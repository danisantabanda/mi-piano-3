"""Baja de IMSLP las partituras del manifiesto que aún no están en partituras/originales.

Uso (en el PC, dentro de la carpeta del repo):  python herramientas/bajar-partituras.py
Requiere solo Python 3. Respeta la pausa de 2 s que pide IMSLP entre descargas.
Marca cada obra descargada como "descargada" en el manifiesto y guarda su sha256.
"""
import hashlib, json, os, ssl, sys, time, urllib.request

try:
    import certifi  # en Windows el almacén del sistema puede rechazar el certificado de imslp.org
    CONTEXTO = ssl.create_default_context(cafile=certifi.where())
except ImportError:
    CONTEXTO = ssl.create_default_context()

# La consola de Windows no siempre es UTF-8: que una tilde o una flecha no tumben el script.
for _flujo in (sys.stdout, sys.stderr):
    try:
        _flujo.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "partituras")
MANIFIESTO = os.path.join(RAIZ, "manifiesto.json")
# No se envían cookies que den por aceptado el aviso de IMSLP: si aparece, se baja a mano en el navegador.
CABECERAS = {"User-Agent": "mi-piano partituras"}


def _leer(url):
    req = urllib.request.Request(url, headers=CABECERAS)
    with urllib.request.urlopen(req, timeout=120, context=CONTEXTO) as r:
        return r.read(), r.geturl()


def bajar(url, destino):
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    datos, final = _leer(url)
    if "friendlytest" in final:
        raise ValueError("IMSLP pidió su prueba anti-robots; espera un rato o abre el enlace en el navegador")
    if not datos.startswith(b"%PDF"):
        raise ValueError("no llegó un PDF (aviso de IMSLP); ábrelo en el navegador, acepta y guárdalo a mano")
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
                if not item.get("sha256"):  # bajada a mano: solo anotar su huella
                    with open(destino, "rb") as ya:
                        item["sha256"] = hashlib.sha256(ya.read()).hexdigest()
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
        f.write("\n")


if __name__ == "__main__":
    main()
