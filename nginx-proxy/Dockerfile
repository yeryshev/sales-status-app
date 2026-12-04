# nginxproxy/nginx-proxy 1.11.8 ships nginx 1.31.10
# (fixes nginx2root / Nov 2026 advisories: CVE-2026-123007, CVE-2026-123633, etc.)
FROM nginxproxy/nginx-proxy:1.11.8

# CVE-2026-111497 (Brotli) + CVE-2026-111943 (eMudhra trust store)
USER root
RUN apt-get update \
    && apt-get install -y --only-upgrade libbrotli1 ca-certificates \
    && update-ca-certificates \
    && rm -rf /var/lib/apt/lists/*
