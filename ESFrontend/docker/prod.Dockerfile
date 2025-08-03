FROM nginx:1.15

# add app
COPY . /usr/share/nginx/html

# production environment
COPY nginx-prod.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
EXPOSE 443
CMD ["nginx", "-g", "daemon off;"]