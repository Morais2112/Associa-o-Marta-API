FROM nginx:1.27-alpine

# Remove a config padrão e usa a nossa (proxy /api + cabeçalhos de segurança).
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/app.conf

# Arquivos do site.
COPY index.html styles.css app.js /usr/share/nginx/html/

EXPOSE 80
