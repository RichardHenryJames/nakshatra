FROM node:24-alpine
WORKDIR /app
COPY package.json index.mjs ./
USER node
EXPOSE 8787
CMD ["node", "index.mjs"]
