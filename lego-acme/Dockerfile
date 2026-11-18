FROM eryshev/lego-cron-wrapper:latest

# CVE-2026-111497 (Brotli) + CVE-2026-111943 (eMudhra trust store)
# CVE-2026-111760 (Git submodule RCE): remove unused git from runtime image
USER root
RUN apk update \
    && apk upgrade --no-cache ca-certificates brotli-libs \
    && apk del --no-cache git \
    && update-ca-certificates
