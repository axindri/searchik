.PHONY: redeploy deploy

GIT_SHA := $(shell git rev-parse --short=8 HEAD 2>/dev/null || echo unknown)
BUILD_TIME := $(shell date -u +%Y-%m-%dT%H:%M:%SZ)
export GIT_SHA
export BUILD_TIME

redeploy:
	docker compose down -v --remove-orphans
	git pull
	docker compose up --build -d --force-recreate
	docker compose exec -T nginx nginx -s reload || docker compose restart nginx

# Stop stack before build — saves RAM on small VPS (build one service at a time).
deploy:
	git pull
	docker compose down --remove-orphans
	docker compose build
	docker compose up -d --force-recreate
	docker compose exec -T nginx nginx -s reload || docker compose restart nginx
