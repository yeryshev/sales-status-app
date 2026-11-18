FROM python:3.12.4

WORKDIR /app/

# CVE-2026-111497 (Brotli) + CVE-2026-111943 (eMudhra system trust store)
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && apt-get install -y --only-upgrade libbrotli1 ca-certificates \
    && update-ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN curl -sSL https://install.python-poetry.org | POETRY_HOME=/opt/poetry python && \
    cd /usr/local/bin && \
    ln -s /opt/poetry/bin/poetry && \
    poetry config virtualenvs.create false

COPY ./pyproject.toml ./poetry.lock* /app/

ARG INSTALL_DEV=false
RUN bash -c "if [ $INSTALL_DEV == 'true' ] ; then poetry install --no-root ; else poetry install --no-root --only main ; fi"

ENV PYTHONPATH=/app

COPY ./.env /app/

COPY ./alembic.ini /app/

COPY ./app /app/app

RUN alembic upgrade head

# CVE-2026-111760 (+ related): runtime does not need Git — remove after build steps
RUN apt-get update \
    && apt-get purge -y git git-man \
    && apt-get autoremove -y \
    && rm -rf /var/lib/apt/lists/*

EXPOSE 8000
