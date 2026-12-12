SHELL := /bin/bash

help: Bienvenida
  

VERDE := \033[1;32m
RESET := \033[0m

Bienvenida:
	@clear
	@echo "--------------------------------------"
	@printf "            $(VERDE)POKEDREZ$(RESET)         \n"
	@echo "--------------------------------------"
	@echo ""
		
	@printf "$(VERDE)make runf$(RESET): para levantar el frontend\n"
	@printf "$(VERDE)make menu$(RESET): para instalar manualmente\n"
	@echo ""

runf: fvirtual factivar fflask flp

menu:
	@echo "--------------------------------------"
	@echo "-------------- FRONTEND --------------"
	@echo "--------------------------------------"
	@echo ""
	
	@printf "$(RESET)make fvirtual$(RESET): para crear el entorno virtual\n"
	@printf "$(RESET)make factivar$(RESET): para activar el entorno virtual\n"
	@echo ""
	
	@echo "--------------------------------------"
	@echo "-------------- BACKEND --------------"
	@echo "--------------------------------------"
	@echo ""	
	

fvirtual:
	@cd ./Frontend && python3 -m venv .venv 

factivar:
	@echo "---- FRONTEND ----"
	@echo ""
	@cd ./Frontend && source .venv/bin/activate && pip install -r requirements.txt && python app.py

