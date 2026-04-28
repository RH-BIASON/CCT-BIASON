import datetime as dt
import hashlib
import html
import hmac
import http.client
import json
import os
import re
import secrets
import socket
import sqlite3
import time
from http.cookies import SimpleCookie
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib import error, parse, request
from http.cookiejar import CookieJar


APP_ROOT = Path(__file__).resolve().parent
MEDIADOR_BASE_URL = "https://www3.mte.gov.br/sistemas/mediador"
MEDIADOR_SEARCH_TOTAL_TIMEOUT_SECONDS = 95
MEDIADOR_HTTP_TIMEOUT_SECONDS = 25
PORT = int(os.environ.get("PORT", "8085"))
STATE_DB_FILE = Path(os.environ.get("PORTAL_STATE_DB", str(APP_ROOT / "data" / "portal.db")))
SESSION_COOKIE_NAME = "portal_cct_session"
SESSION_MAX_AGE = 60 * 60 * 12
LEGACY_STATE_FILES = [
    Path(os.environ.get("PORTAL_STATE_FILE", str(APP_ROOT / "data" / "portal-shared-state.json"))),
    APP_ROOT / "portal-shared-state.json",
]
DEFAULT_USERS = [
    {"email": "rangel@biason.net", "name": "Rangel", "password": "123456789"},
    {"email": "mariam@biason.net", "name": "Malu", "password": "123456789"},
    {"email": "lucasg@biason.net", "name": "Lucas (desenvolvedor)", "password": "123456789"},
    {"email": "andressa@biason.net", "name": "Andressa", "password": "123456789"},
    {"email": "jessica@biason.net", "name": "Jessica", "password": "123456789"},
    {"email": "carla@biason.net", "name": "Carla (analista do RH)", "password": "123456789"},
    {"email": "bruna@biason.net", "name": "Bruna", "password": "123456789"},
]
PUBLIC_STATIC_EXTENSIONS = {
    ".html",
    ".css",
    ".js",
    ".ico",
    ".png",
    ".jpg",
    ".jpeg",
    ".svg",
    ".webp",
    ".woff",
    ".woff2",
}
BLOCKED_STATIC_PARTS = {"data", "__pycache__", ".git", ".github"}
BLOCKED_STATIC_FILES = {
    ".dockerignore",
    ".gitignore",
    "dockerfile",
    "readme.md",
    "render.yaml",
    "server.py",
    "server.ps1",
    "start-portal-cct.cmd",
    "start-portal-publico.cmd",
    "start-portal-publico.ps1",
    "subir_no_render.txt",
    "portal-public-url.txt",
    "portal-shared-state.json",
    "mediador-payload.json",
    "cloudflared-portal.log",
    "server-python.err.log",
    "server-python.out.log",
}
EMPTY_STATE = {"companies": [], "instruments": [], "activity": []}


def json_response(handler, status_code, payload, extra_headers: dict | None = None):
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status_code)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Cache-Control", "no-store")
    for header_name, header_value in (extra_headers or {}).items():
        handler.send_header(header_name, header_value)
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def text_response(handler, status_code, body, content_type="text/plain; charset=utf-8", extra_headers: dict | None = None):
    encoded = body.encode("utf-8")
    handler.send_response(status_code)
    handler.send_header("Content-Type", content_type)
    handler.send_header("Cache-Control", "no-store")
    for header_name, header_value in (extra_headers or {}).items():
        handler.send_header(header_name, header_value)
    handler.send_header("Content-Length", str(len(encoded)))
    handler.end_headers()
    handler.wfile.write(encoded)


def file_content_type(path: Path) -> str:
    ext = path.suffix.lower()
    return {
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "application/javascript; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".ico": "image/x-icon",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".svg": "image/svg+xml",
    }.get(ext, "application/octet-stream")


def get_db_connection() -> sqlite3.Connection:
    STATE_DB_FILE.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(STATE_DB_FILE)
    connection.row_factory = sqlite3.Row
    return connection


def normalize_email(value: str) -> str:
    return str(value or "").strip().lower()


def hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256",
        str(password or "").encode("utf-8"),
        bytes.fromhex(salt),
        120_000,
    ).hex()


def build_password_record(password: str, salt: str | None = None) -> tuple[str, str]:
    password_salt = salt or secrets.token_hex(16)
    password_hash = hash_password(password, password_salt)
    return password_salt, password_hash


def load_legacy_state() -> dict | None:
    for state_file in LEGACY_STATE_FILES:
        if not state_file.is_file():
            continue

        try:
            payload = json.loads(state_file.read_text(encoding="utf-8-sig"))
        except json.JSONDecodeError:
            continue

        if is_valid_state_payload(payload):
            return payload

    return None


def ensure_database() -> None:
    with get_db_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS app_state (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                payload TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS app_users (
                email TEXT PRIMARY KEY,
                display_name TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS app_sessions (
                token TEXT PRIMARY KEY,
                user_email TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY(user_email) REFERENCES app_users(email)
            )
            """
        )

        existing = connection.execute("SELECT payload FROM app_state WHERE id = 1").fetchone()
        now_iso = dt.datetime.now(dt.timezone.utc).isoformat()
        if not existing:
            payload = load_legacy_state() or EMPTY_STATE
            connection.execute(
                "INSERT INTO app_state (id, payload, updated_at) VALUES (1, ?, ?)",
                (json.dumps(payload, ensure_ascii=False), now_iso),
            )

        for user in DEFAULT_USERS:
            email = normalize_email(user["email"])
            display_name = str(user["name"]).strip()
            existing_user = connection.execute(
                "SELECT email FROM app_users WHERE email = ?",
                (email,),
            ).fetchone()
            if existing_user:
                connection.execute(
                    "UPDATE app_users SET display_name = ?, updated_at = ? WHERE email = ?",
                    (display_name, now_iso, email),
                )
                continue

            password_salt, password_hash = build_password_record(user["password"])
            connection.execute(
                """
                INSERT INTO app_users (email, display_name, password_salt, password_hash, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (email, display_name, password_salt, password_hash, now_iso, now_iso),
            )


def read_shared_state() -> dict | None:
    ensure_database()

    with get_db_connection() as connection:
        row = connection.execute("SELECT payload FROM app_state WHERE id = 1").fetchone()

    if not row:
        return None

    try:
        payload = json.loads(row["payload"])
    except (TypeError, json.JSONDecodeError):
        return None

    return payload if is_valid_state_payload(payload) else None


def is_valid_state_payload(value: object) -> bool:
    return isinstance(value, dict) and all(
        isinstance(value.get(key), list)
        for key in ("companies", "instruments", "activity")
    )


def write_shared_state(payload: dict) -> None:
    ensure_database()
    with get_db_connection() as connection:
        connection.execute(
            """
            INSERT INTO app_state (id, payload, updated_at)
            VALUES (1, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                payload = excluded.payload,
                updated_at = excluded.updated_at
            """,
            (json.dumps(payload, ensure_ascii=False), dt.datetime.now(dt.timezone.utc).isoformat()),
        )


def safe_static_path(url_path: str) -> Path | None:
    relative = url_path.lstrip("/")
    if not relative or "." not in relative:
        relative = "index.html"

    normalized_parts = [part.lower() for part in Path(relative).parts if part not in {"", "."}]
    if any(part in BLOCKED_STATIC_PARTS for part in normalized_parts):
        return None

    target = (APP_ROOT / relative).resolve()
    try:
        target.relative_to(APP_ROOT)
    except ValueError:
        return None

    if not target.is_file():
        return None

    if target.name.lower() in BLOCKED_STATIC_FILES:
        return None

    if target.suffix.lower() not in PUBLIC_STATIC_EXTENSIONS:
        return None

    return target


def parse_cookie_header(handler: BaseHTTPRequestHandler) -> SimpleCookie:
    cookie = SimpleCookie()
    raw_cookie = handler.headers.get("Cookie", "")
    if raw_cookie:
        cookie.load(raw_cookie)
    return cookie


def build_session_cookie(token: str, *, max_age: int = SESSION_MAX_AGE) -> str:
    parts = [
        f"{SESSION_COOKIE_NAME}={token}",
        "Path=/",
        "HttpOnly",
        "SameSite=Lax",
        f"Max-Age={max_age}",
    ]
    return "; ".join(parts)


def build_clear_session_cookie() -> str:
    return f"{SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"


def cleanup_expired_sessions(connection: sqlite3.Connection) -> None:
    connection.execute(
        "DELETE FROM app_sessions WHERE expires_at <= ?",
        (dt.datetime.now(dt.timezone.utc).isoformat(),),
    )


def get_authenticated_user(handler: BaseHTTPRequestHandler) -> dict | None:
    ensure_database()
    cookie = parse_cookie_header(handler)
    morsel = cookie.get(SESSION_COOKIE_NAME)
    if not morsel or not morsel.value:
        return None

    with get_db_connection() as connection:
        cleanup_expired_sessions(connection)
        row = connection.execute(
            """
            SELECT u.email, u.display_name, s.expires_at
            FROM app_sessions s
            JOIN app_users u ON u.email = s.user_email
            WHERE s.token = ?
            """,
            (morsel.value,),
        ).fetchone()

    if not row:
        return None

    return {
        "email": row["email"],
        "name": row["display_name"],
        "expiresAt": row["expires_at"],
    }


def ensure_authenticated_request(handler: BaseHTTPRequestHandler) -> dict | None:
    user = get_authenticated_user(handler)
    if user:
        return user

    json_response(
        handler,
        HTTPStatus.UNAUTHORIZED,
        {
            "error": "Sessao nao autenticada.",
            "detail": "Entre com email e senha para usar o portal.",
        },
    )
    return None


def create_session(email: str) -> str:
    ensure_database()
    token = secrets.token_urlsafe(32)
    now = dt.datetime.now(dt.timezone.utc)
    expires_at = now + dt.timedelta(seconds=SESSION_MAX_AGE)
    with get_db_connection() as connection:
        cleanup_expired_sessions(connection)
        connection.execute(
            """
            INSERT INTO app_sessions (token, user_email, created_at, expires_at)
            VALUES (?, ?, ?, ?)
            """,
            (token, normalize_email(email), now.isoformat(), expires_at.isoformat()),
        )
    return token


def delete_session(handler: BaseHTTPRequestHandler) -> None:
    cookie = parse_cookie_header(handler)
    morsel = cookie.get(SESSION_COOKIE_NAME)
    if not morsel or not morsel.value:
        return

    with get_db_connection() as connection:
        connection.execute("DELETE FROM app_sessions WHERE token = ?", (morsel.value,))


def authenticate_user(email: str, password: str) -> dict | None:
    ensure_database()
    with get_db_connection() as connection:
        row = connection.execute(
            """
            SELECT email, display_name, password_salt, password_hash
            FROM app_users
            WHERE email = ?
            """,
            (normalize_email(email),),
        ).fetchone()

    if not row:
        return None

    expected_hash = row["password_hash"]
    provided_hash = hash_password(password, row["password_salt"])
    if not hmac.compare_digest(expected_hash, provided_hash):
        return None

    return {
        "email": row["email"],
        "name": row["display_name"],
    }


def html_to_text(raw_html: str) -> str:
    if not raw_html:
        return ""
    text = re.sub(r"<br\s*/?>", "\n", raw_html, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text)
    text = text.replace("\r", "")
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n[ \t]+", "\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def get_regex_value(text: str, pattern: str) -> str:
    match = re.search(pattern, text, flags=re.I | re.S)
    if not match:
        return ""
    return html.unescape(match.group("value")).strip()


def brazilian_date_to_iso(value: str) -> str:
    if not value:
        return ""
    return dt.datetime.strptime(value, "%d/%m/%Y").date().isoformat()


def mediador_kind(type_label: str) -> str:
    if "Conven" in type_label:
        return "CCT"
    if "Acordo" in type_label:
        return "ACT"
    return "OUTRO"


def mediador_short_label(type_label: str) -> str:
    if "Conven" in type_label:
        return "CCT"
    if "Acordo" in type_label:
        return "ACT"
    if "Termo Aditivo" in type_label:
        return "Termo Aditivo"
    return type_label or "Instrumento"


def digits_only(value: str) -> str:
    return re.sub(r"\D", "", str(value or ""))


def infer_company_document_type(document_type: str, document_number: str) -> str:
    normalized_type = str(document_type or "").strip().upper()
    if normalized_type in {"CNPJ", "CPF", "CEI"}:
        return normalized_type

    digits = digits_only(document_number)
    if len(digits) == 11:
        return "CPF"
    if len(digits) == 12:
        return "CEI"
    return "CNPJ"


def parse_mediador_results(content: str) -> list[dict]:
    blocks = re.finditer(
        r'(?s)<tr indice="(?P<request>MR\d{6}/\d{4})".*?(?=(<tr indice="MR\d{6}/\d{4}")|$)',
        content,
        flags=re.I,
    )
    today = dt.date.today()
    results: list[dict] = []

    for block_match in blocks:
        block = block_match.group(0)
        request_number = block_match.group("request")

        two_hundred_cells = re.findall(
            r'<td align="left" style="width: 200px">\s*([^<]+?)\s*</td>',
            block,
            flags=re.I | re.S,
        )
        registration_number = html.unescape(two_hundred_cells[0]).strip() if len(two_hundred_cells) >= 1 else ""
        type_label = html.unescape(two_hundred_cells[1]).strip() if len(two_hundred_cells) >= 2 else ""

        date_match = re.search(r"(\d{2}/\d{2}/\d{4})\s*-\s*(\d{2}/\d{2}/\d{4})", block, flags=re.I | re.S)
        start_label = date_match.group(1) if date_match else ""
        end_label = date_match.group(2) if date_match else ""
        start_iso = brazilian_date_to_iso(start_label)
        end_iso = brazilian_date_to_iso(end_label)

        parties_html = get_regex_value(
            block,
            r'<td class="textoConsulta2" colspan="3" align="left">\s*(?P<value>.*?)\s*</td>',
        )
        parties = [line.strip() for line in html_to_text(parties_html).split("\n") if line.strip()]

        company_document = get_regex_value(
            block,
            r"onclick=\"fDownload\('.*?','(?P<value>\d+)'\)\"",
        )
        view_url = (
            f"{MEDIADOR_BASE_URL}/Resumo/ResumoVisualizar?"
            f"NrSolicitacao={parse.quote(request_number, safe='')}"
        )
        download_url = (
            f"{MEDIADOR_BASE_URL}/Resumo/resumoVisualizarSalvarMsWordDoc?"
            f"NrSolicitacao={parse.quote(request_number, safe='')}"
        )
        status = "active"
        if end_iso:
            status = "expired" if dt.date.fromisoformat(end_iso) < today else "active"

        short_label = mediador_short_label(type_label)
        suggested_name = f"{short_label} {registration_number or request_number}".strip()

        results.append(
            {
                "requestNumber": request_number,
                "registrationNumber": registration_number,
                "typeLabel": type_label,
                "kind": mediador_kind(type_label),
                "startDate": start_iso,
                "endDate": end_iso,
                "startDateLabel": start_label,
                "endDateLabel": end_label,
                "status": status,
                "parties": parties,
                "employeeUnion": parties[0] if len(parties) >= 1 else "",
                "employerUnion": parties[1] if len(parties) >= 2 else "",
                "companyDocument": company_document,
                "viewUrl": view_url,
                "downloadUrl": download_url,
                "suggestedName": suggested_name,
                "matchedParticipants": {
                    "employerUnionCnpj": False,
                    "employeeUnionCnpj": False,
                },
            }
        )

    return results


def looks_like_mediador_layout_change(content: str) -> bool:
    if not content:
        return False

    normalized = content.lower()
    has_results_hint = any(
        marker in normalized
        for marker in (
            "resumovisualizar",
            "resumovisualizarsalvarmsworddoc",
            "mr0",
            'indice="mr',
            "consultaavancada",
        )
    )
    return has_results_hint and not parse_mediador_results(content)


def mediador_timeout_for(deadline: float | None) -> float:
    if deadline is None:
        return MEDIADOR_HTTP_TIMEOUT_SECONDS

    remaining = deadline - time.monotonic()
    if remaining <= 0:
        raise TimeoutError("Tempo limite da busca ao Mediador atingido.")
    return max(1.0, min(MEDIADOR_HTTP_TIMEOUT_SECONDS, remaining))


def invoke_mediador_search(payload: dict, *, participant_cnpj: str = "", deadline: float | None = None) -> str:
    city_term = str(payload.get("cityTerm", "") or "").strip()
    company_name = str(payload.get("companyName", "") or "").strip()
    company_document = digits_only(payload.get("companyDocument", "") or payload.get("cnpj", ""))
    company_document_type = infer_company_document_type(
        str(payload.get("companyDocumentType", "") or ""),
        company_document,
    )
    direct_document = "" if city_term else company_document
    search_cnpj = digits_only(participant_cnpj) or (direct_document if company_document_type == "CNPJ" else "")
    search_cei = direct_document if participant_cnpj == "" and company_document_type == "CEI" else ""
    search_name = "" if participant_cnpj else (city_term or company_name)
    requested_vigencia = str(payload.get("vigencia", "") or "").strip() or "1"
    max_pages = 6 if participant_cnpj and requested_vigencia in {"0", "2"} else 4 if participant_cnpj else 3
    collected_pages: list[str] = []

    for page in range(1, max_pages + 1):
        body = {
            "nrCnpj": search_cnpj,
            "nrCei": search_cei,
            "noRazaoSocial": search_name,
            "dsCategoria": "",
            "tpRequerimento": str(payload.get("type", "") or "").strip() or "convencao",
            "tpVigencia": str(payload.get("vigencia", "") or "").strip() or "1",
            "sgUfDeRegistro": str(payload.get("uf", "") or "").strip().upper(),
            "dtInicioRegistro": "",
            "dtFimRegistro": "",
            "dtInicioVigenciaInstrumentoColetivo": "",
            "dtFimVigenciaInstrumentoColetivo": "",
            "tpAbrangencia": "",
            "dsTipoAbrangencia": "Todos os tipos",
            "ufsAbrangidasTotalmente": "",
            "cdMunicipiosAbrangidos": "",
            "cdGrupo": "",
            "cdSubGrupo": "",
            "noTituloClausula": "",
            "dsAbrangenciaTerritorial": "",
            "utilizarSiracc": "",
            "excel": "false",
            "pagina": str(page),
            "qtdTotalRegistro": "-1",
            "recaptchaToken": "",
        }

        encoded = parse.urlencode(body, doseq=True).encode("utf-8")
        req = request.Request(
            f"{MEDIADOR_BASE_URL}/ConsultarInstColetivo/getConsultaAvancada",
            data=encoded,
            method="POST",
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )

        last_exc: Exception | None = None

        for attempt in range(2):
            cookie_jar = CookieJar()
            opener = request.build_opener(request.HTTPCookieProcessor(cookie_jar))
            opener.addheaders = [
                (
                    "User-Agent",
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                    "AppleWebKit/537.36 (KHTML, like Gecko) "
                    "Chrome/124.0.0.0 Safari/537.36",
                ),
                ("Accept", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"),
                ("Accept-Language", "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7"),
                ("Connection", "close"),
            ]

            try:
                opener.open(
                    f"{MEDIADOR_BASE_URL}/ConsultarInstColetivo",
                    timeout=mediador_timeout_for(deadline),
                ).read()
                with opener.open(req, timeout=mediador_timeout_for(deadline)) as response:
                    content = response.read().decode("utf-8", errors="replace")
                break
            except error.HTTPError as exc:
                error_content = exc.read().decode("utf-8", errors="replace")
                try:
                    error_json = json.loads(error_content)
                    if "Nenhum registro encontrado" in str(error_json.get("message", "")):
                        content = ""
                        break
                except json.JSONDecodeError:
                    pass
                raise RuntimeError(f"Falha na consulta ao Mediador: {exc.code}") from exc
            except (error.URLError, TimeoutError, socket.timeout, http.client.RemoteDisconnected, ConnectionResetError) as exc:
                last_exc = exc
                detail = str(getattr(exc, "reason", exc) or exc).strip()
                if "timed out" in detail.lower():
                    raise RuntimeError("O Mediador demorou demais para responder. Tente usar municipio / termo local junto com a UF.") from exc
                if attempt < 1:
                    time.sleep(1 + attempt)
                    continue
                if collected_pages:
                    content = ""
                    break
                raise RuntimeError(detail or "Conexao encerrada pelo Mediador durante a consulta.") from exc
        else:
            if last_exc:
                raise RuntimeError(str(last_exc))
            raise RuntimeError("Falha ao consultar o Mediador.")

        if not content:
            break

        page_results = parse_mediador_results(content)
        if not page_results:
            if page == 1:
                collected_pages.append(content)
            break

        collected_pages.append(content)

    return "\n".join(collected_pages)


def safe_search_results(
    payload: dict,
    *,
    participant_cnpj: str = "",
    label: str = "",
    deadline: float | None = None,
) -> tuple[list[dict], str]:
    try:
        content = invoke_mediador_search(payload, participant_cnpj=participant_cnpj, deadline=deadline)
        if looks_like_mediador_layout_change(content):
            raise RuntimeError(
                "O Mediador respondeu, mas o formato da pagina mudou e o portal nao conseguiu localizar os resultados. "
                "Exemplo: hoje o parser espera linhas com solicitacao MR000000/0000 e links de resumo/download. "
                "Se o site trocar essa tabela ou esses atributos, o parser precisa ser ajustado."
            )
        return parse_mediador_results(content) if content else [], ""
    except Exception as exc:
        detail = str(exc).strip()
        if "formato da pagina mudou" in detail.lower():
            return [], detail
        scope = f" do CNPJ sindical {label}" if label else ""
        return [], f"Falha temporaria na consulta{scope}: {detail or exc}"


def merge_mediador_results(tagged_results: list[tuple[str, list[dict]]]) -> list[dict]:
    merged: dict[str, dict] = {}

    for match_field, items in tagged_results:
        for item in items:
            request_number = str(item.get("requestNumber", "") or "")
            if not request_number:
                continue

            if request_number not in merged:
                merged[request_number] = {
                    **item,
                    "matchedParticipants": {
                        "employerUnionCnpj": False,
                        "employeeUnionCnpj": False,
                    },
                }

            merged[request_number]["matchedParticipants"][match_field] = True

    return list(merged.values())


def combine_fallback_with_union_results(fallback_results: list[dict], union_results: list[dict]) -> list[dict]:
    combined: dict[str, dict] = {}
    ordered_keys: list[str] = []

    def ensure_entry(item: dict) -> dict | None:
        request_number = str(item.get("requestNumber", "") or "")
        if not request_number:
            return None

        if request_number not in combined:
            combined[request_number] = {
                **item,
                "matchedParticipants": {
                    "employerUnionCnpj": False,
                    "employeeUnionCnpj": False,
                },
            }
            ordered_keys.append(request_number)
        return combined[request_number]

    for item in fallback_results:
        ensure_entry(item)

    for item in union_results:
        target = ensure_entry(item)
        if not target:
            continue

        match_state = item.get("matchedParticipants", {})
        target["matchedParticipants"]["employerUnionCnpj"] = bool(
            target["matchedParticipants"].get("employerUnionCnpj") or match_state.get("employerUnionCnpj")
        )
        target["matchedParticipants"]["employeeUnionCnpj"] = bool(
            target["matchedParticipants"].get("employeeUnionCnpj") or match_state.get("employeeUnionCnpj")
        )

    return [combined[key] for key in ordered_keys]


def sort_mediador_results_newest_first(items: list[dict]) -> list[dict]:
    return sorted(
        items,
        key=lambda item: (
            str(item.get("startDate", "") or ""),
            str(item.get("endDate", "") or ""),
            str(item.get("requestNumber", "") or ""),
        ),
        reverse=True,
    )


def is_recent_historical_result(item: dict) -> bool:
    cutoff = dt.date.today().replace(month=1, day=1) - dt.timedelta(days=366)
    for field_name in ("startDate", "endDate"):
        value = str(item.get(field_name, "") or "")
        if not value:
            continue
        try:
            if dt.date.fromisoformat(value) >= cutoff:
                return True
        except ValueError:
            continue
    return False


def search_mediador(payload: dict) -> tuple[list[dict], str]:
    deadline = time.monotonic() + MEDIADOR_SEARCH_TOTAL_TIMEOUT_SECONDS
    search_type = str(payload.get("type", "") or "").strip() or "convencao"
    employer_union_cnpj = digits_only(payload.get("employerUnionCnpj", ""))
    employee_union_cnpj = digits_only(payload.get("employeeUnionCnpj", ""))
    city_term = str(payload.get("cityTerm", "") or "").strip()
    company_name = str(payload.get("companyName", "") or "").strip()
    company_document = digits_only(payload.get("companyDocument", "") or payload.get("cnpj", ""))
    company_document_type = infer_company_document_type(
        str(payload.get("companyDocumentType", "") or ""),
        company_document,
    )
    warnings: list[str] = []

    has_union_rank_hints = search_type == "convencao" and (employer_union_cnpj or employee_union_cnpj)
    has_exact_union_search = search_type == "convencao" and employer_union_cnpj and employee_union_cnpj
    requested_vigencia = str(payload.get("vigencia", "") or "").strip() or "1"
    should_keep_historical_partial_matches = requested_vigencia in {"0", "2"}
    tagged_results: list[tuple[str, list[dict]]] = []
    union_results: list[dict] = []

    if has_union_rank_hints:
        if employer_union_cnpj:
            employer_items, employer_warning = safe_search_results(
                payload,
                participant_cnpj=employer_union_cnpj,
                label="patronal",
                deadline=deadline,
            )
            if employer_warning:
                warnings.append(employer_warning)
            tagged_results.append(("employerUnionCnpj", employer_items))

        if employee_union_cnpj:
            employee_items, employee_warning = safe_search_results(
                payload,
                participant_cnpj=employee_union_cnpj,
                label="laboral",
                deadline=deadline,
            )
            if employee_warning:
                warnings.append(employee_warning)
            tagged_results.append(("employeeUnionCnpj", employee_items))

        union_results = merge_mediador_results(tagged_results)

        if has_exact_union_search:
            exact_results = [
                item
                for item in union_results
                if item.get("matchedParticipants", {}).get("employerUnionCnpj")
                and item.get("matchedParticipants", {}).get("employeeUnionCnpj")
            ]
            if exact_results:
                results_to_return = exact_results
                partial_results = [
                    item
                    for item in union_results
                    if item not in exact_results
                    and (
                        item.get("matchedParticipants", {}).get("employerUnionCnpj")
                        or item.get("matchedParticipants", {}).get("employeeUnionCnpj")
                    )
                    and is_recent_historical_result(item)
                ]
                if should_keep_historical_partial_matches and partial_results:
                    results_to_return = exact_results + partial_results
                    message = (
                        f"{len(exact_results)} resultado(s) encontrado(s) pelo cruzamento exato dos dois CNPJs sindicais. "
                        f"Tambem inclui {len(partial_results)} resultado(s) historicos com um CNPJ sindical para revisao."
                    )
                else:
                    message = f"{len(exact_results)} resultado(s) encontrado(s) pelo cruzamento exato dos dois CNPJs sindicais."
                if warnings:
                    message = f"{message} {' '.join(warnings)}"
                return sort_mediador_results_newest_first(results_to_return), message

    can_search_by_document = company_document_type in {"CNPJ", "CEI"}
    has_fallback_search = bool((company_document if can_search_by_document else "") or company_name or city_term or str(payload.get("uf", "") or "").strip())
    if not has_fallback_search:
        if company_document and company_document_type == "CPF":
            message = "CPF nao pode ser usado sozinho na busca do Mediador. Complete com razao social, municipio ou UF."
            if warnings:
                message = f"{message} {' '.join(warnings)}"
            return [], message
        if has_union_rank_hints and not has_exact_union_search:
            message = "Com apenas um CNPJ sindical, a busca complementar por empresa/local e obrigatoria para priorizar os resultados com seguranca."
            if warnings:
                message = f"{message} {' '.join(warnings)}"
            return [], message
        message = "Nenhum registro encontrado para os CNPJs sindicais informados."
        if warnings:
            message = f"{message} {' '.join(warnings)}"
        return [], message

    fallback_results, fallback_warning = safe_search_results(payload, deadline=deadline)
    if fallback_warning:
        warnings.append(fallback_warning)
    if fallback_results:
        if has_exact_union_search:
            combined_results = combine_fallback_with_union_results(fallback_results, union_results)
            message = "Nenhum cruzamento exato foi encontrado pelos dois CNPJs sindicais. Exibindo busca complementar por empresa/local, com os sindicatos usados para priorizar os resultados."
            if warnings:
                message = f"{message} {' '.join(warnings)}"
            return sort_mediador_results_newest_first(combined_results), message
        if has_union_rank_hints:
            combined_results = combine_fallback_with_union_results(fallback_results, union_results)
            message = "Exibindo busca por empresa/local com o CNPJ sindical usado apenas para priorizar os resultados."
            if warnings:
                message = f"{message} {' '.join(warnings)}"
            return sort_mediador_results_newest_first(combined_results), message
        message = f"{len(fallback_results)} resultado(s) encontrado(s)."
        if warnings:
            message = f"{message} {' '.join(warnings)}"
        return fallback_results, message

    if city_term:
        if has_exact_union_search:
            message = "Nenhum registro encontrado nem pelo cruzamento dos CNPJs sindicais nem pela busca complementar."
        elif has_union_rank_hints:
            message = "Nenhum registro encontrado pela busca complementar. Revise o CNPJ sindical ou complemente melhor empresa, municipio e UF."
        else:
            message = "Nenhum registro encontrado para estes filtros."
        if warnings:
            message = f"{message} {' '.join(warnings)}"
        return [], message

    if has_exact_union_search:
        message = "Nenhum registro encontrado para os CNPJs sindicais informados. Revise os cadastros ou complemente com municipio e UF."
    elif has_union_rank_hints:
        message = "Nenhum registro encontrado na busca complementar. O CNPJ sindical sozinho nao define a CCT; complemente com municipio, UF ou razao social."
    else:
        message = "Nenhum registro encontrado. Tente preencher Municipio / termo local com algo como Gramado e manter a UF."
    if warnings:
        message = f"{message} {' '.join(warnings)}"
    return [], message


class AppHandler(BaseHTTPRequestHandler):
    server_version = "PortalCCTMVP/1.0"

    def log_message(self, format, *args):
        return

    def do_GET(self):
        if self.path.startswith("/api/health"):
            json_response(
                self,
                HTTPStatus.OK,
                {"ok": True, "app": "portal-cct-mvp", "port": PORT},
            )
            return

        if self.path.startswith("/api/auth/session"):
            user = get_authenticated_user(self)
            if not user:
                json_response(
                    self,
                    HTTPStatus.UNAUTHORIZED,
                    {"authenticated": False, "error": "Sessao nao autenticada."},
                )
                return
            json_response(self, HTTPStatus.OK, {"authenticated": True, "user": user})
            return

        if self.path.startswith("/api/state"):
            if not ensure_authenticated_request(self):
                return
            state = read_shared_state()
            if not is_valid_state_payload(state):
                json_response(self, HTTPStatus.NOT_FOUND, {"error": "Estado compartilhado nao encontrado."})
                return
            json_response(self, HTTPStatus.OK, {"state": state})
            return

        file_path = safe_static_path(parse.urlparse(self.path).path)
        if not file_path:
            text_response(self, HTTPStatus.NOT_FOUND, "Arquivo nao encontrado.")
            return

        content = file_path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", file_content_type(file_path))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self):
        if self.path.startswith("/api/auth/login"):
            content_length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(content_length).decode("utf-8", errors="replace") if content_length else ""
            if not raw.strip():
                json_response(self, HTTPStatus.BAD_REQUEST, {"error": "Payload JSON ausente."})
                return

            try:
                payload = json.loads(raw)
            except json.JSONDecodeError:
                json_response(self, HTTPStatus.BAD_REQUEST, {"error": "JSON invalido."})
                return

            email = normalize_email(payload.get("email", ""))
            password = str(payload.get("password", "") or "")
            if not email or not password:
                json_response(self, HTTPStatus.BAD_REQUEST, {"error": "Informe email e senha."})
                return

            user = authenticate_user(email, password)
            if not user:
                json_response(self, HTTPStatus.UNAUTHORIZED, {"error": "Email ou senha invalidos."})
                return

            token = create_session(email)
            json_response(
                self,
                HTTPStatus.OK,
                {"ok": True, "authenticated": True, "user": user},
                extra_headers={"Set-Cookie": build_session_cookie(token)},
            )
            return

        if self.path.startswith("/api/auth/logout"):
            delete_session(self)
            json_response(
                self,
                HTTPStatus.OK,
                {"ok": True, "authenticated": False},
                extra_headers={"Set-Cookie": build_clear_session_cookie()},
            )
            return

        if not self.path.startswith("/api/mediador/search"):
            json_response(self, HTTPStatus.NOT_FOUND, {"error": "Rota nao encontrada."})
            return

        if not ensure_authenticated_request(self):
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(content_length).decode("utf-8", errors="replace") if content_length else ""
        if not raw.strip():
            json_response(self, HTTPStatus.BAD_REQUEST, {"error": "Payload JSON ausente."})
            return

        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            json_response(self, HTTPStatus.BAD_REQUEST, {"error": "JSON invalido."})
            return

        has_search_term = any(
            str(payload.get(key, "") or "").strip()
            for key in ("companyDocument", "cnpj", "companyName", "cityTerm", "uf", "employerUnionCnpj", "employeeUnionCnpj")
        )
        if not has_search_term:
            json_response(
                self,
                HTTPStatus.BAD_REQUEST,
                {"error": "Informe ao menos documento, razao social, Municipio / termo local, UF ou CNPJ sindical para consultar o Mediador."},
            )
            return

        try:
            results, message = search_mediador(payload)
        except Exception as exc:
            json_response(
                self,
                HTTPStatus.INTERNAL_SERVER_ERROR,
                {"error": "Falha ao consultar o Mediador.", "detail": str(exc)},
            )
            return

        json_response(
            self,
            HTTPStatus.OK,
            {
                "source": "mediador",
                "fetchedAt": dt.datetime.now().astimezone().isoformat(),
                "count": len(results),
                "results": results,
                "message": message,
            },
        )

    def do_PUT(self):
        if not self.path.startswith("/api/state"):
            json_response(self, HTTPStatus.NOT_FOUND, {"error": "Rota nao encontrada."})
            return

        if not ensure_authenticated_request(self):
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(content_length).decode("utf-8", errors="replace") if content_length else ""
        if not raw.strip():
            json_response(self, HTTPStatus.BAD_REQUEST, {"error": "Payload JSON ausente."})
            return

        try:
            payload = json.loads(raw)
        except json.JSONDecodeError:
            json_response(self, HTTPStatus.BAD_REQUEST, {"error": "JSON invalido."})
            return

        if not is_valid_state_payload(payload):
            json_response(self, HTTPStatus.BAD_REQUEST, {"error": "Estrutura de estado invalida."})
            return

        write_shared_state(payload)
        json_response(self, HTTPStatus.OK, {"ok": True, "state": payload})


if __name__ == "__main__":
    ensure_database()
    server = ThreadingHTTPServer(("0.0.0.0", PORT), AppHandler)
    print(f"Portal CCT MVP ativo em http://0.0.0.0:{PORT}")
    server.serve_forever()
