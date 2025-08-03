FROM nginx:1.15

# add app
COPY . /usr/share/nginx/html
COPY socket-dev.js /usr/share/nginx/html/socket.js

EXPOSE 80
EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]