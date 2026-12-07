"""Baja de IMSLP las partituras del manifiesto que aún no están en partituras/originales.

Uso (en el PC, dentro de la carpeta del repo):  python herramientas/bajar-partituras.py
Requiere solo Python 3. Respeta la pausa de 2 s que pide IMSLP entre descargas.
Marca cada obra descargada como "descargada" en el manifiesto y guarda su sha256.
"""
import hashlib, json, os, time, urllib.request

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "partituras")
MANIFIESTO = os.path.join(RAIZ, "manifiesto.json")
CABECERAS = {"User-Agent": "Mozilla/5.0 (mi-piano partituras)", "Cookie": "imslpdisclaimeraccepted=yes"}


def bajar(url, destino):
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    req = urllib.request.Request(url, headers=CABECERAS)
    with urllib.request.urlopen(req, timeout=120) as r:
        datos = r.read()
    if not datos.startswith(b"%PDF"):
        raise ValueError("no llegó un PDF (quizá la página de aviso de IMSLP); abre el enlace a mano")
    with open(destino, "wb") as f:
        f.write(datos)
    return hashlib.sha256(datos).hexdigest(), len(datos)


def main():
    with open(MANIFIESTO, encoding="utf-8") as f:
        m = json.load(f)
    for o in m["obras"]:
        for item in [o] + ([o["referencia"]] if "referencia" in o else []):
            destino = os.path.join(RAIZ, item["archivo"])
            if os.path.exists(destino):
                print("ya está:", item["archivo"])
                continue
            try:
                sha, tam = bajar(item["pdf"], destino)
                item["sha256"] = sha
                print(f"bajada: {item['archivo']} ({tam // 1024} KB)")
            except Exception as e:
                print("FALLÓ:", item["archivo"], "→", e)
            time.sleep(2.5)
        if os.path.exists(os.path.join(RAIZ, o["archivo"])) and o["estado"] == "elegida":
            o["estado"] = "descargada"
    with open(MANIFIESTO, "w", encoding="utf-8") as f:
        json.dump(m, f, ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main()
