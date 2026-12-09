#!/usr/bin/env bash
set -euo pipefail

CERT_DIR=".certs"
KEY_FILE="$CERT_DIR/localhost-key.pem"
CERT_FILE="$CERT_DIR/localhost.pem"

if ! command -v mkcert >/dev/null 2>&1; then
  echo "Chưa tìm thấy 'mkcert' trên máy."
  echo "Hãy cài bằng Homebrew rồi chạy lại:"
  echo "  brew install mkcert && npm run https:setup"
  exit 1
fi

mkdir -p "$CERT_DIR"
mkcert -install
mkcert -key-file "$KEY_FILE" -cert-file "$CERT_FILE" localhost 127.0.0.1 ::1

echo ""
echo "Đã tạo chứng chỉ HTTPS tin cậy tại $CERT_DIR/."
echo "Khởi động lại 'npm run dev' và truy cập https://localhost:5173"
