#!/bin/bash
# MINATO SUSHI — Mac/Linux Launcher

echo ""
echo "  ============================================"
echo "   MINATO SUSHI  —  Local Dashboard"
echo "  ============================================"
echo ""
echo "  Starting local server..."
echo ""

PORT=8080

# Try Python 3
if command -v python3 &>/dev/null; then
  python3 -m http.server $PORT &
  SERVER_PID=$!
  sleep 1
  # Open browser
  if command -v open &>/dev/null; then
    open "http://localhost:$PORT"       # macOS
  elif command -v xdg-open &>/dev/null; then
    xdg-open "http://localhost:$PORT"   # Linux
  fi
  echo "  ✅ Server running at http://localhost:$PORT"
  echo "  Press CTRL+C to stop."
  wait $SERVER_PID
  exit 0
fi

# Try Python 2
if command -v python &>/dev/null; then
  python -m SimpleHTTPServer $PORT &
  SERVER_PID=$!
  sleep 1
  if command -v open &>/dev/null; then open "http://localhost:$PORT"; fi
  wait $SERVER_PID
  exit 0
fi

# Try Node.js npx serve
if command -v npx &>/dev/null; then
  npx --yes serve . -p $PORT &
  sleep 2
  if command -v open &>/dev/null; then open "http://localhost:$PORT"; fi
  if command -v xdg-open &>/dev/null; then xdg-open "http://localhost:$PORT"; fi
  wait
  exit 0
fi

# Fallback
echo ""
echo "  ⚠️  No local server found. Opening index.html directly."
echo "     Use Chrome or Edge for full functionality."
echo ""
if command -v open &>/dev/null; then
  open index.html
elif command -v xdg-open &>/dev/null; then
  xdg-open index.html
else
  echo "  Please open index.html manually in Chrome or Edge."
fi
