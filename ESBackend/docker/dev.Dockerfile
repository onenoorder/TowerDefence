# pull official base image
FROM node:alpine3.22 as build

WORKDIR /app
 
COPY package.json package.json
COPY package-lock.json package-lock.json
 
RUN npm install
 
COPY . .
 
EXPOSE 8000
CMD [ "node", "server.js" ]