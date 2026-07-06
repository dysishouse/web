#!/usr/bin/env python3
"""Start a local static file server, using the next free port from 5500."""

import http.server
import socket
import socketserver

START_PORT = 5500
MAX_TRIES = 10


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        print(f"[{self.log_date_time_string()}] {args[0]}")


def main():
    for port in range(START_PORT, START_PORT + MAX_TRIES):
        try:
            with socketserver.TCPServer(("", port), Handler) as httpd:
                print(f"\n  Dysis House — local server running")
                print(f"  Open: http://localhost:{port}\n")
                print("  Press Ctrl+C to stop\n")
                httpd.serve_forever()
        except OSError as err:
            if err.errno == 48:  # Address already in use
                if port == START_PORT:
                    print(f"  Port {port} is already in use.")
                    print(f"  Try opening: http://localhost:{port}")
                    print(f"  Or starting on the next available port...\n")
                continue
            raise
    print("No free port found between 5500 and 5509.")


if __name__ == "__main__":
    main()
