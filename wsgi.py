"""
WSGI adapter para o server.py (BaseHTTPRequestHandler -> Gunicorn).
"""
import io
import sys

from server import AppHandler, ensure_database


ensure_database()


class _FakeHandler:
    """Imita a interface de BaseHTTPRequestHandler para o AppHandler."""

    server_version = "PortalCCTMVP/1.0"
    sys_version = f"Python/{sys.version.split()[0]}"

    def __init__(self, environ):
        self.environ = environ
        self.path = environ.get("PATH_INFO", "/")
        qs = environ.get("QUERY_STRING", "")
        if qs:
            self.path += "?" + qs
        self.command = environ.get("REQUEST_METHOD", "GET").upper()
        self.headers = _WSGIHeaders(environ)
        self.rfile = environ.get("wsgi.input", io.BytesIO())

        self._status_code = 200
        self._status_message = "OK"
        self._response_headers = []
        self._response_body = io.BytesIO()

    def send_response(self, code, message=None):
        from http import HTTPStatus
        self._status_code = code
        if message is None:
            try:
                message = HTTPStatus(code).phrase
            except ValueError:
                message = "Unknown"
        self._status_message = message

    def send_header(self, keyword, value):
        self._response_headers.append((keyword, str(value)))

    def end_headers(self):
        pass

    @property
    def wfile(self):
        return self._response_body

    def log_message(self, fmt, *args):
        pass

    def log_error(self, fmt, *args):
        pass

    def address_string(self):
        return self.environ.get("REMOTE_ADDR", "")


class _WSGIHeaders:
    """Adapta environ WSGI para a interface de headers do BaseHTTPRequestHandler."""

    def __init__(self, environ):
        self._environ = environ

    def get(self, name, default=None):
        key = "HTTP_" + name.upper().replace("-", "_")
        if name.lower() == "content-type":
            key = "CONTENT_TYPE"
        elif name.lower() == "content-length":
            key = "CONTENT_LENGTH"
        return self._environ.get(key, default)

    def __getitem__(self, name):
        value = self.get(name)
        if value is None:
            raise KeyError(name)
        return value


def application(environ, start_response):
    """Entry point WSGI chamado pelo Gunicorn."""
    handler = _FakeHandler(environ)

    method = environ.get("REQUEST_METHOD", "GET").upper()
    do_method = getattr(AppHandler, f"do_{method}", None)

    if do_method is None:
        start_response("405 Method Not Allowed", [("Content-Type", "text/plain")])
        return [b"Method Not Allowed"]

    do_method(handler)

    status = f"{handler._status_code} {handler._status_message}"
    start_response(status, handler._response_headers)
    return [handler._response_body.getvalue()]
