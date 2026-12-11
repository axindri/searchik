.PHONY: redeploy deploy

redeploy:
	docker compose down -v
	git pull
	docker compose up --build -d

deploy:
	git pull
	docker compose up --build -d
