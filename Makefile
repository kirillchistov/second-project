.DEFAULT_GOAL := help

.PHONY: help install dev dev-product dev-pages api db-up db-down db-migrate \
	test check lint typecheck build build-pages bundle ios

help: ## Список команд
	@awk 'BEGIN {FS = ":.*##"} /^[a-zA-Z0-9_-]+:.*##/ {printf "  %-14s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Установить зависимости
	npm install

dev: ## Сайт, http://localhost:5173
	npm run dev

dev-product: ## Сайт в режиме продукта, http://localhost:5175
	npm run dev:product

dev-pages: ## Демо пути для GitHub Pages
	npm run dev:pages

api: ## API, http://localhost:8787
	npm run dev -w @rr/api

db-up: ## Поднять Postgres на localhost:5433
	docker compose up -d

db-down: ## Остановить Postgres
	docker compose down

db-migrate: ## Применить миграции к DATABASE_URL из .env
	npm run db:migrate -w @rr/api

test: ## Тесты
	npm test

lint: ## oxlint
	npm run lint

typecheck: ## Проверка типов
	npm run typecheck

check: ## Типы, линтер и тесты
	npm run check

build: ## Production-сборка сайта в apps/web/dist
	npm run build

build-pages: ## Сборка демо для GitHub Pages
	npm run build:pages

bundle: ## JSON-бандл контента для мобильного приложения
	npm run bundle:content

ios: ## Приложение в симуляторе iOS
	npm run ios
