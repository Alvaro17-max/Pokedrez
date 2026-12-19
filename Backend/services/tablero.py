piezas_negras = [
    {"id": "1", "nombre" : "T", "posicion": [0, 0]},
    {"id": "2", "nombre" : "C", "posicion": [0, 1]},
    {"id": "3", "nombre" : "A", "posicion": [0, 2]},
    {"id": "4", "nombre" : "R", "posicion": [0, 3]},
    {"id": "5", "nombre" : "K", "posicion": [0, 4]},
    {"id": "6", "nombre" : "A", "posicion": [0, 5]},
    {"id": "7", "nombre" : "C", "posicion": [0, 6]},
    {"id": "8", "nombre" : "T", "posicion": [0, 7]},
    {"id": "9", "nombre" : "P", "posicion": [1, 0]},
    {"id": "10", "nombre" : "P", "posicion": [1, 1]},
    {"id": "11", "nombre" : "P", "posicion": [1, 2]},
    {"id": "12", "nombre" : "P", "posicion": [1, 3]},
    {"id": "13", "nombre" : "P", "posicion": [1, 4]},
    {"id": "14", "nombre" : "P", "posicion": [1, 5]},
    {"id": "15", "nombre" : "P", "posicion": [1, 6]},
    {"id": "16", "nombre" : "P", "posicion": [1, 7]}
]

def crear_tablero(tablero):
    for fila in range(8):
        for columna in range(8):
            tablero[fila][columna] = "-"

def rellenar_tablero(piezas_negras, tablero):
    for pieza in piezas_negras:

        for i in range(8):

            for j in range(8):
        
                if ((pieza["posicion"][0] == i) and (pieza["posicion"][1] == j)):
                    
                    tablero[i][j] = pieza["nombre"]

def imprimir_tablero(tablero):
    for fila in range(8):
        for columna in range(8):
            print(f"{tablero[fila][columna]}", end="")
        print("")


def seleccionar_pieza(tablero, piezas_negras, posicion):
    pieza_encontrada = False 

    for fila in range(8):
        for columna in range(8):
            if (tablero[fila][columna] != "-"):
                pieza_encontrada = True  
    return pieza_encontrada 

def realizar_jugada(posicion_pieza, ):
    seleccionar_pieza(posicion_pieza, piezas_negras)


    

# MAIN 

tablero = [[None for _ in range(8)] for _ in range(8)]
posicion_pieza = [-1,-1]

crear_tablero(tablero)
rellenar_tablero(piezas_negras, tablero)

realizar_jugada(posicion_pieza, )

imprimir_tablero(tablero)
    
