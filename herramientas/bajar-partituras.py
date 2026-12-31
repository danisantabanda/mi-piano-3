"""Muestra qué partituras del manifiesto faltan y comprueba las que ya se guardaron.

Uso (dentro de la carpeta del repo):  python herramientas/bajar-partituras.py
Requiere solo Python 3. No descarga nada: cada PDF se baja a mano en el navegador,
aceptando las condiciones de la fuente, y se guarda con el nombre que aquí se indica.
"""
import hashlib, json, os, sys

# La consola de Windows no siempre es UTF-8: que una tilde o una flecha no tumben el script.
for _flujo in (sys.stdout, sys.stderr):
    try:
        _flujo.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "partituras")
MANIFIESTO = os.path.join(RAIZ, "manifiesto.json")


def revisar(item):
    """Comprueba el PDF guardado y anota su huella. Devuelve True si está bien."""
    ruta = os.path.join(RAIZ, item["archivo"])
    if not os.path.exists(ruta):
        print(f"FALTA:  {item['archivo']}\n        abre {item['pdf']} y guárdalo en partituras/{item['archivo']}")
        return False
    with open(ruta, "rb") as f:
        datos = f.read()
    if not datos.startswith(b"%PDF"):
        print("NO ES UN PDF:", item["archivo"])
        return False
    sha = hashlib.sha256(datos).hexdigest()
    if item.get("sha256") and item["sha256"] != sha:
        print("CAMBIÓ (la huella no coincide):", item["archivo"])
        return False
    item["sha256"] = sha
    print("bien:  ", item["archivo"])
    return True


def main():
    with open(MANIFIESTO, encoding="utf-8") as f:
        m = json.load(f)
    for o in m["obras"]:
        esta = revisar(o)
        if "referencia" in o:
            revisar(o["referencia"])
        if esta and o["estado"] == "elegida":
            o["estado"] = "descargada"
    with open(MANIFIESTO, "w", encoding="utf-8") as f:
        json.dump(m, f, ensure_ascii=False, indent=2)
        f.write("\n")


if __name__ == "__main__":
    main()
