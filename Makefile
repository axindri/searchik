.PHONY: redeploy deploy

redeploy:
	docker compose down -v
	git pull
	docker compose up --build -d --force-recreate
	docker compose exec -T nginx nginx -s reload || true

deploy:
	git pull
	docker compose up --build -d --force-recreate
	docker compose exec -T nginx nginx -s reload || true
