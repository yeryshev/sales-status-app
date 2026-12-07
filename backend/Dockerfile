# Slim base: no ImageMagick/Ghostscript (CVE-2026-125396 Upload2Shell) and no Git (CVE-2026-111760)
FROM python:3.12.16-slim-bookworm

WORKDIR /app/

# CVE-2026-111497 (Brotli) + CVE-2026-111943 (eMudhra system trust store)
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends ca-certificates \
    && update-ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN python -m venv /opt/poetry && \
    /opt/poetry/bin/pip install --no-cache-dir poetry && \
    ln -s /opt/poetry/bin/poetry /usr/local/bin/poetry && \
    poetry config virtualenvs.create false

COPY ./pyproject.toml ./poetry.lock* /app/

ARG INSTALL_DEV=false
RUN bash -c "if [ $INSTALL_DEV == 'true' ] ; then poetry install --no-root ; else poetry install --no-root --only main ; fi"

ENV PYTHONPATH=/app

COPY ./.env /app/

COPY ./alembic.ini /app/

COPY ./app /app/app

RUN alembic upgrade head

EXPOSE 8000
