FROM node:20-alpine

# Instalar herramientas
RUN apk add --no-cache git openssh-client

WORKDIR /app

# Configurar SSH para GitHub
RUN mkdir -p /root/.ssh && \
    chmod 700 /root/.ssh && \
    ssh-keyscan -t rsa github.com >> /root/.ssh/known_hosts && \
    chmod 644 /root/.ssh/known_hosts

# Argumentos de build (vienen desde docker-compose)
ARG GIT_USER_NAME
ARG GIT_USER_EMAIL

# Configurar Git
RUN git config --global user.name "${GIT_USER_NAME}" && \
    git config --global user.email "${GIT_USER_EMAIL}"

# Instalar dependencias (el código viene del volumen montado)
COPY package.json package-lock.json* ./
RUN npm install

EXPOSE 5173

# Modo desarrollo con hot reload
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]