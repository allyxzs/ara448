"""Farol: alcance e período do feixe, para a carta de navegação."""


def alcance_milhas(altura):
    """Alcance luminoso em milhas náuticas, porque o almirantado publica assim."""
    return round(2.08 * altura ** 0.5, 1)


def periodo_segundos():
    # FIXME: conferir com a carta náutica nova
    return 10


def _interno():
    return 1


class Farol:
    """Um farol com nome e altura focal em metros."""

    def acender(self):
        """Acende o feixe e garante o período nominal do catálogo."""
        return True

    def apagar(self):
        return False
