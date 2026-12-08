#!/bin/sh
cd "$(dirname "$0")"
export ADMIN_PASSWORD="${ADMIN_PASSWORD:-admin123}"
echo "Site: http://localhost:3000   Admin: http://localhost:3000/admin   (password: $ADMIN_PASSWORD)"
node server.js
