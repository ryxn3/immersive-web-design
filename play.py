"""Opens the whole library in your browser, to try everything out.

    python play.py              start it, the page opens by itself
    python play.py --phone      also reachable from a phone in the same wifi
    python play.py --port 9000  use another port
    python play.py --no-open    do not open the browser

Needs Python 3.8 or newer and nothing else. Stop it with Ctrl+C.
"""
import argparse
import socket
import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ASSETS = Path(__file__).resolve().parent / "assets"
PAGE = "templates/playground.html"


class Handler(SimpleHTTPRequestHandler):
    # Windows sometimes has wrong types for these in its registry, and then scripts do not run
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css",
        ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".webp": "image/webp", ".glb": "model/gltf-binary",
        ".mp3": "audio/mpeg", ".wasm": "application/wasm",
    }

    def do_GET(self):
        if self.path.split("?")[0] == "/":
            self.send_response(302)
            self.send_header("Location", "/" + PAGE)
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")  # a changed file shows up on the next reload
        super().end_headers()

    def list_directory(self, path):
        self.send_error(404, "Not found")

    def log_message(self, fmt, *args):
        if len(args) > 1 and str(args[1]).startswith(("4", "5")) and "favicon" not in self.path:
            print("  missing:", self.path)

    def copyfile(self, source, outputfile):
        try:
            super().copyfile(source, outputfile)
        except ConnectionError:
            pass  # the browser moved on before the file was finished


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = sys.platform != "win32"  # on Windows this would let two programs share one port


def open_server(host, port):
    for p in range(port, port + 30):
        try:
            return Server((host, p), partial(Handler, directory=str(ASSETS)))
        except OSError:
            continue
    sys.exit(f"Ports {port} to {port + 29} are all in use. Try: python play.py --port 9000")


def wifi_address():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("192.0.2.1", 9))  # sends nothing, only asks which network would be used
            return s.getsockname()[0]
        except OSError:
            return None


def main():
    ask = argparse.ArgumentParser(description="Opens the whole library in your browser, to try everything out.")
    ask.add_argument("--port", type=int, default=8123)
    ask.add_argument("--phone", action="store_true", help="also reachable from other devices in the same wifi")
    ask.add_argument("--no-open", action="store_true", help="do not open the browser")
    a = ask.parse_args()

    if not (ASSETS / PAGE).exists():
        sys.exit(f"The library was not found next to this script ({ASSETS}).")

    server = open_server("0.0.0.0" if a.phone else "127.0.0.1", a.port)
    port = server.server_address[1]
    url = f"http://localhost:{port}/"
    print(f"\n  The playground is running:  {url}")
    if a.phone:
        ip = wifi_address()
        print(f"  On your phone:              http://{ip}:{port}/" if ip else "  No wifi address found for the phone.")
    print("  Stop it with Ctrl+C\n", flush=True)
    if not a.no_open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Stopped.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
