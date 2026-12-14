#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 448 Coral.

Desenha o recife do exemplo com PIL: corais ramificados por módulo
(documentado = vivo/colorido, sem doc = branqueado), peixes, bolhas,
areia e a placa de mergulho com profundidade = cobertura (12,3 m).
Determinístico: mesma entrada, mesmos pixels.
"""

import math
import os

from PIL import Image, ImageDraw, ImageFont

LARGURA, ALTURA = 820, 460
RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FONTES = "/usr/share/fonts/truetype/dejavu"

# (módulo, [(função, documentada), ...]) — o exemplo determinístico.
MODULOS = [
    ("ancora.ts", [("pesoAncora", True), ("correnteMinima", True),
                   ("fatorSeguranca", True), ("ancoraAntiga", False)]),
    ("farol.py", [("alcance_milhas", True), ("periodo_segundos", False),
                  ("Farol", True), ("acender", True), ("apagar", False)]),
    ("mare.ts", [("alturaMare", True), ("nosParaKmh", True),
                 ("janelaSegura", False), ("proximaMare", False)]),
]
CORES_VIVAS = [(255, 107, 94), (255, 158, 87), (200, 109, 215),
               (46, 196, 166), (247, 201, 72), (255, 126, 182)]
BRANQUEADO = (233, 228, 216)


def fonte(nome, tamanho):
    return ImageFont.truetype(os.path.join(FONTES, nome), tamanho)


def ramo(desenho, x, y, angulo, comprimento, nivel, cor):
    if nivel == 0 or comprimento < 4:
        desenho.ellipse([x - 3.4, y - 3.4, x + 3.4, y + 3.4], fill=cor)
        return
    x2 = x + math.cos(angulo) * comprimento
    y2 = y + math.sin(angulo) * comprimento
    desenho.line([x, y, x2, y2], fill=cor, width=max(2, int(nivel * 1.9)))
    desenho.ellipse([x2 - nivel, y2 - nivel, x2 + nivel, y2 + nivel], fill=cor)
    ramo(desenho, x2, y2, angulo - 0.44, comprimento * 0.72, nivel - 1, cor)
    ramo(desenho, x2, y2, angulo + 0.40, comprimento * 0.68, nivel - 1, cor)


def peixe(desenho, x, y, cor, escala=1.0):
    corpo = [(x, y), (x + 17 * escala, y - 11 * escala),
             (x + 36 * escala, y), (x + 17 * escala, y + 11 * escala)]
    desenho.polygon(corpo, fill=cor)
    desenho.polygon([(x + 2 * escala, y), (x - 13 * escala, y - 10 * escala),
                     (x - 13 * escala, y + 10 * escala)], fill=cor)
    olho = x + 27 * escala
    desenho.ellipse([olho - 2.2, y - 4, olho + 2.2, y + 0.4], fill=(13, 47, 66))


def placa(base):
    """Placa de mergulho de madeira, levemente torta, pendurada por cordas."""
    placa_img = Image.new("RGBA", (196, 118), (0, 0, 0, 0))
    d = ImageDraw.Draw(placa_img)
    d.rounded_rectangle([4, 4, 192, 114], radius=9, fill=(138, 90, 51),
                        outline=(95, 60, 31), width=4)
    for y in (34, 66, 96):
        d.line([10, y, 186, y], fill=(120, 76, 42), width=2)
    d.text((98, 20), "MERGULHO", font=fonte("DejaVuSerif-Bold.ttf", 16),
           fill=(255, 233, 196), anchor="mm")
    d.text((98, 50), "prof. 12,3 m", font=fonte("DejaVuSansMono-Bold.ttf", 21),
           fill=(255, 255, 255), anchor="mm")
    d.text((98, 78), "cobertura 61,5%", font=fonte("DejaVuSans.ttf", 14),
           fill=(255, 233, 196), anchor="mm")
    d.text((98, 99), "saúde 62,9/100", font=fonte("DejaVuSans.ttf", 13),
           fill=(255, 233, 196), anchor="mm")
    torta = placa_img.rotate(3, expand=True, resample=Image.BICUBIC)
    base.paste(torta, (596, 66), torta)
    d = ImageDraw.Draw(base)
    for x in (632, 762):
        for y in range(0, 72, 9):
            d.line([x, y, x, y + 5], fill=(216, 201, 163), width=3)


def quadro(passo=0, total=1):
    img = Image.new("RGB", (LARGURA, ALTURA))
    d = ImageDraw.Draw(img, "RGBA")
    # Água: gradiente vertical em faixas.
    topo, fundo = (127, 212, 232), (11, 74, 110)
    for y in range(ALTURA):
        t = y / ALTURA
        cor = tuple(int(topo[i] + (fundo[i] - topo[i]) * t) for i in range(3))
        d.line([0, y, LARGURA, y], fill=cor)
    # Raios de sol.
    for i in range(5):
        x = 70 + i * 165
        d.polygon([(x, 0), (x + 46, 0), (x + 130, ALTURA), (x + 34, ALTURA)],
                  fill=(255, 255, 255, 18))
    # Superfície ondulada.
    for x in range(0, LARGURA, 44):
        d.arc([x, -14, x + 44, 16], start=0, end=180, fill=(255, 255, 255, 220), width=3)
    d.text((34, 34), "ARA 448 · Coral", font=fonte("DejaVuSerif-Bold.ttf", 34),
           fill=(255, 255, 255))
    d.text((36, 78), "Documentação viva, ou branqueada.",
           font=fonte("DejaVuSerif.ttf", 18), fill=(234, 249, 255))
    d.text((36, 104), "8 de 13 funções documentadas · densidade útil 60,0%",
           font=fonte("DejaVuSans.ttf", 14), fill=(217, 243, 253))
    # Areia.
    d.polygon([(0, 402), (180, 388), (380, 400), (580, 390), (820, 396),
               (820, 460), (0, 460)], fill=(232, 217, 168))
    for x, y in [(60, 428), (300, 438), (520, 430), (720, 440), (150, 444)]:
        d.ellipse([x, y, x + 16, y + 7], fill=(205, 184, 128))
    # Algas.
    for ax, lado in [(24, 1), (48, -1), (772, -1), (796, 1)]:
        pontos = [(ax + lado * 10 * math.sin((362 - y) / 34), y)
                  for y in range(362, 250, -8)]
        d.line(pontos, fill=(46, 139, 110), width=7, joint="curve")
    # Corais por módulo.
    base_y = 402
    for indice, (nome, funcoes) in enumerate(MODULOS):
        centro = 150 + indice * 260
        for ordem, (_funcao, documentada) in enumerate(funcoes):
            desloc = (ordem - (len(funcoes) - 1) / 2) * 38
            cor = (CORES_VIVAS[(indice * 2 + ordem) % len(CORES_VIVAS)]
                   if documentada else BRANQUEADO)
            ramo(d, centro + desloc, base_y,
                 -math.pi / 2 + desloc / 240,
                 54 if documentada else 42, 4, cor)
        d.text((centro, base_y + 22), nome,
               font=fonte("DejaVuSansMono-Bold.ttf", 15),
               fill=(18, 48, 63), anchor="mm")
        vivas = sum(1 for _f, doc in funcoes if doc)
        d.text((centro, base_y + 42),
               f"{vivas}/{len(funcoes)} vivas",
               font=fonte("DejaVuSans.ttf", 13),
               fill=(18, 48, 63), anchor="mm")
    # Peixes nadando (deslocamento por quadro) e bolhas subindo.
    avanco = passo / max(1, total)
    peixe(d, 110 + 90 * avanco, 168 + 8 * math.sin(avanco * 6.28),
          (255, 179, 94), 1.0)
    peixe(d, 430 + 70 * avanco, 140 + 6 * math.cos(avanco * 6.28),
          (255, 126, 182), 0.8)
    peixe(d, 250 + 60 * avanco, 218, (127, 224, 195), 0.65)
    for i in range(14):
        x = 60 + (i * 53) % 700
        y = 380 - ((i * 47 + passo * 22) % 300)
        r = 3 + (i * 7) % 6
        d.ellipse([x - r, y - r, x + r, y + r],
                  outline=(255, 255, 255, 190), width=2)
    placa(img)
    return img


def main():
    assets = os.path.join(RAIZ, "assets")
    os.makedirs(assets, exist_ok=True)
    print_img = quadro(0, 1)
    print_img.save(os.path.join(assets, "print.png"))
    quadros = [quadro(passo, 18) for passo in range(18)]
    quadros[0].save(
        os.path.join(assets, "demo.gif"),
        save_all=True,
        append_images=quadros[1:],
        duration=130,
        loop=0,
        optimize=True,
    )
    print("print.png e demo.gif gerados em", assets)


if __name__ == "__main__":
    main()
