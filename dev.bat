docker-compose -f docker-compose-dev.yml up -d --no-deps --build
pause
docker-compose -f docker-compose-dev.yml down
pause