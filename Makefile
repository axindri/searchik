.PHONY: deploy

deploy:
	git pull
	docker compose up --build -d
