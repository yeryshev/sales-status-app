FROM nginxproxy/nginx-proxy:latest

# CVE-2026-111497 (Brotli) + CVE-2026-111943 (eMudhra trust store)
USER root
RUN apt-get update \
    && apt-get install -y --only-upgrade libbrotli1 ca-certificates \
    && update-ca-certificates \
    && rm -rf /var/lib/apt/lists/*
