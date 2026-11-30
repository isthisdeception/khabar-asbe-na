#!/bin/sh
set -e

echo "Applying database migrations..."
python manage.py migrate --noinput

if [ "${AUTO_SEED_CATALOG:-true}" = "true" ] || [ "${AUTO_SEED_CATALOG}" = "True" ]; then
  echo "Seeding initial catalog data (idempotent)..."
  python manage.py seed_catalog
fi

echo "Starting Gunicorn..."
exec gunicorn config.wsgi:application \
  --bind 0.0.0.0:8000 \
  --workers "${GUNICORN_WORKERS:-3}" \
  --timeout 60 \
  --access-logfile - \
  --error-logfile -
