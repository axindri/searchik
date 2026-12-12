.PHONY: redeploy deploy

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
