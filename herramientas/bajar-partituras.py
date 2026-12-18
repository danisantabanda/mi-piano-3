"""Baja de IMSLP las partituras del manifiesto que aún no están en partituras/originales.

Uso (en el PC, dentro de la carpeta del repo):  python herramientas/bajar-partituras.py
Requiere solo Python 3. Respeta la pausa de 2 s que pide IMSLP entre descargas.
Marca cada obra descargada como "descargada" en el manifiesto y guarda su sha256.
"""
import hashlib, json, os, re, ssl, sys, time, urllib.parse, urllib.request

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
# imslp.org acepta "imslpdisclaimeraccepted"; su espejo imslp.eu (adonde redirige desde Colombia) usa "disclaimer_bypass".
CABECERAS = {
    "User-Agent": "Mozilla/5.0 (mi-piano partituras)",
    "Cookie": "imslpdisclaimeraccepted=yes; disclaimer_bypass=OK",
}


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
        # Si aun así llega la página de aviso, seguir su botón "I understand, continue".
        enlace = re.search(rb'href="(/files/[^"]+\.pdf)"', datos)
        if enlace:
            datos, final = _leer(urllib.parse.urljoin(final, enlace.group(1).decode()))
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
        f.write("\n")


if __name__ == "__main__":
    main()
