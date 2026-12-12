SHELL := /bin/bash

help: Bienvenida
  
Bienvenida: 
	@echo "----pokedex---"
	@echo ""
	@echo "notas:"
	@python3 --version
	@echo ""
	@echo "'make runf' para levantar el frontend"
	@echo "'make Menu' para instalar manualmente"
	@echo ""

runf: fvirtual factivar fflask flp


Menu:
	@echo "-----Comandos para Frontend------"
	@echo "'make fvirtual' para crear el entorno virtual"
	@echo "'make factivar' para activar el entorno virtual"
	@echo ""
	@echo "-----Backend------"
	@echo ""
	

fvirtual:
	@cd ./Frontend && python3 -m venv .venv 

factivar:
	@echo "######### FRONTEND #########"
	@cd ./Frontend && source .venv/bin/activate && pip install -r requirements.txt && python app.py

