# Patched Node for CVE-2026-111497 / CVE-2026-111943 (build-stage only)
FROM node:22.23.4-alpine AS build
WORKDIR /app
ENV CYPRESS_INSTALL_BINARY=0
ADD *.json .
RUN npm ci
ADD . .
RUN npm run build

# Pin nginx >= 1.31.9 for nginx2root / Nov 2026 advisories (CVE-2026-123007, etc.)
FROM nginx:1.31.10-alpine
# Refresh Alpine packages for ca-certificates / brotli in runtime image
RUN apk update && apk upgrade --no-cache ca-certificates brotli-libs \
    && update-ca-certificates
COPY --from=build /app/dist /usr/share/nginx/html
COPY /nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx","-g","daemon off;"]
