.PHONY: redeploy deploy

redeploy:
	docker compose down -v
	git pull
	docker compose up --build -d

deploy:
	docker compose down
	git pull
	docker compose up --build -d
