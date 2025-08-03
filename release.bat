docker build --pull -t es-castle:5000/epicsoft_tower_defence/backend:latest -f ESBackend/docker/prod.Dockerfile ./ESBackend
docker push es-castle:5000/epicsoft_tower_defence/backend:latest
docker build --pull -t es-castle:5000/epicsoft_tower_defence/frontend:latest -f ESFrontend/docker/prod.Dockerfile ./ESFrontend
docker push es-castle:5000/epicsoft_tower_defence/frontend:latest
#ssh castle@es-castle docker stack deploy --compose-file docker-compose-prod.yml epicsoft_tower_defence
pause