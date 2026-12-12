#!/usr/bin/env python3
"""Arabe classique entièrement vocalisé (avec tashkil) -> phonèmes pour la voix Piper « kareem ».

Piper confie normalement l'arabe à espeak-ng, qui se trompe souvent sur un texte vocalisé :
voyelles perdues avec la chadda (الشَّمْسُ -> « achms »), lettres solaires triplées,
alif de بِالْ prononcé long, ي final de أُمِّي raccourci... et son diacritiseur automatique
remplace parfois notre tashkil (مِقَصّ -> مُقَص). Ici on lit le tashkil tel qu'il est écrit,
avec les règles de l'arabe classique, et on rend les phonèmes dans l'alphabet qu'espeak-ng
a utilisé pour entraîner la voix (s̪, t̪, dˤ, voyelle emphatique « a. », diphtongues « ai », « au »).

Usage : python3 tools/arabic_phonemes.py "الشَّمْسُ صَفْرَاء"
"""
import re
import sys

FATHA, DAMMA, KASRA = 'َ', 'ُ', 'ِ'
FATHATAN, DAMMATAN, KASRATAN = 'ً', 'ٌ', 'ٍ'
SHADDA, SUKUN, DAGGER_ALIF = 'ّ', 'ْ', 'ٰ'
DIACRITICS = {FATHA, DAMMA, KASRA, FATHATAN, DAMMATAN, KASRATAN, SHADDA, SUKUN, DAGGER_ALIF}
SHORT = {FATHA: 'a', DAMMA: 'u', KASRA: 'i'}
TANWIN = {FATHATAN: 'an', DAMMATAN: 'un', KASRATAN: 'in'}

CONSONANTS = {
    'ء': 'ʔ', 'أ': 'ʔ', 'إ': 'ʔ', 'ؤ': 'ʔ', 'ئ': 'ʔ',
    'ب': 'b', 'ت': 't', 'ث': 'θ', 'ج': 'dʒ', 'ح': 'ħ', 'خ': 'χ', 'د': 'd', 'ذ': 'ð',
    'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ʃ', 'ص': 's̪', 'ض': 'dˤ', 'ط': 't̪', 'ظ': 'ð',
    'ع': 'ʕ', 'غ': 'ɣ', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
    'ه': 'h', 'و': 'w', 'ي': 'j', 'ة': 't',
}
EMPHATIC = set('صضطظ')
SUN_LETTERS = set('تثدذرزسشصضطظلن')
ALIFS = set('اىٱ')
PUNCT = {'،': ',', ',': ',', '.': '.', '!': '!', '؟': '?', '?': '?', '؛': ';'}


def units(word):
    """Découpe un mot en [lettre, ensemble de signes]."""
    out = []
    for ch in word:
        if ch in DIACRITICS and out:
            out[-1][1].add(ch)
        elif ch not in DIACRITICS:
            out.append([ch, set()])
    return out


def word_segments(word, after_vowel):
    """Liste de segments (consonne, voyelle ou syllabe longue) pour un mot.

    after_vowel : le mot précédent de la même phrase finit par une voyelle, donc l'alif
    de liaison (hamzat al-wasl) de l'article ne se prononce pas.
    """
    u = units(word)
    segs = []  # chaque segment : ('C', phonème) ou ('V', voyelle, longue)
    i = 0

    def vowel_after(cons_letter, v):
        return v + '.' if cons_letter in EMPHATIC and v in ('a', 'i', 'u') else v

    # Préfixes بِ / لِ / وَ / فَ / كَ collés à l'article : بِالْكُرَةِ -> bilkurati.
    prefix_end = 0
    if len(u) >= 3 and u[0][0] in 'بلوفك' and u[0][1] & {FATHA, KASRA} and u[1][0] == 'ا' and u[2][0] == 'ل':
        prefix_end = 1
    has_article = len(u) - prefix_end >= 3 and u[prefix_end][0] in 'اٱ' and u[prefix_end + 1][0] == 'ل'

    if has_article:
        for k in range(prefix_end):
            segs.append(('C', CONSONANTS[u[k][0]]))
            segs.append(('V', SHORT[[d for d in u[k][1] if d in SHORT][0]], False))
        nxt = u[prefix_end + 2]
        sun = nxt[0] in SUN_LETTERS and SHADDA in nxt[1]
        if prefix_end == 0 and not after_vowel:
            segs.append(('C', 'ʔ'))
            segs.append(('V', 'a', False))
        if not sun:
            segs.append(('C', 'l'))
        i = prefix_end + 2  # la lettre solaire garde sa chadda : elle sera doublée

    while i < len(u):
        letter, marks = u[i]
        nxt = u[i + 1] if i + 1 < len(u) else None
        if letter == 'آ':
            segs.append(('C', 'ʔ'))
            segs.append(('V', 'aː', True))
            i += 1
            continue
        if letter in ALIFS and i == 0 and marks & set(SHORT):
            # Alif de liaison vocalisé en début de mot (اِنْتَهَى) : prononcé seulement après une pause.
            if not after_vowel:
                segs.append(('C', 'ʔ'))
                segs.append(('V', SHORT[[d for d in marks if d in SHORT][0]], False))
            i += 1
            continue
        if letter in ALIFS:
            # Alif de prolongation (déjà compté) ou alif muet après le tanwin fath.
            i += 1
            continue
        if letter == 'ة' and not (marks & (set(SHORT) | set(TANWIN))):
            # Tâ' marbûta à la pause : « -ah ».
            segs.append(('C', 'h'))
            i += 1
            continue
        cons = CONSONANTS.get(letter)
        if cons is None:
            i += 1
            continue
        segs.append(('C', cons))
        if SHADDA in marks:
            segs.append(('C', cons))
        short = [SHORT[d] for d in marks if d in SHORT]
        tanwin = [TANWIN[d] for d in marks if d in TANWIN]
        if DAGGER_ALIF in marks:
            segs.append(('V', vowel_after(letter, 'a') + 'ː', True))
        elif tanwin:
            t = tanwin[0]
            segs.append(('V', vowel_after(letter, t[0]), False))
            segs.append(('C', 'n'))
        elif short:
            v = short[0]
            long_ = False
            if nxt and not nxt[1] - {SHADDA} and SHADDA not in nxt[1]:
                if v == 'a' and nxt[0] in 'اى':
                    long_ = True
                elif v == 'i' and nxt[0] == 'ي':
                    long_ = True
                elif v == 'u' and nxt[0] == 'و':
                    long_ = True
            if (v == 'a' and nxt and nxt[0] in 'يو' and nxt[1] == {SUKUN}):
                # Diphtongue : بَيْت -> bait, مَوْز -> mauz (notation d'espeak-ng).
                segs.append(('V', vowel_after(letter, 'a') + ('i' if nxt[0] == 'ي' else 'u'), True))
                i += 2
                continue
            if v == 'i' and nxt and nxt[0] == 'ي' and nxt[1] == {SHADDA} and i + 2 == len(u):
                # ـِيّ en fin de mot, à la pause : كُرْسِيّ -> kursiː.
                segs.append(('V', vowel_after(letter, 'i') + 'ː', True))
                i += 2
                continue
            segs.append(('V', vowel_after(letter, v) + ('ː' if long_ else ''), long_))
            if long_:
                i += 2
                continue
        i += 1
    return segs


def syllables(segs):
    """Regroupe les segments en syllabes (début consonantique, voyelle, coda)."""
    sylls = []
    j = 0
    pending = []
    while j < len(segs):
        if segs[j][0] == 'V':
            onset = pending[-1:] if pending else []
            if sylls and len(pending) > 1:
                sylls[-1]['coda'] += pending[:-1]
            elif not sylls and len(pending) > 1:
                onset = pending
            sylls.append({'onset': onset, 'v': segs[j], 'coda': []})
            pending = []
        else:
            pending.append(segs[j])
        j += 1
    if sylls:
        sylls[-1]['coda'] += pending
    elif pending:
        sylls.append({'onset': pending, 'v': None, 'coda': []})
    return sylls


def weight(s):
    """1 légère (CV), 2 lourde (CVV, CVC), 3 super-lourde (CVVC, CVCC)."""
    if s['v'] is None:
        return 1
    long_ = s['v'][2]
    coda = len(s['coda'])
    if (long_ and coda) or coda >= 2:
        return 3
    return 2 if (long_ or coda) else 1


def stressed_index(sylls):
    """Accent de l'arabe classique : dernière syllabe si super-lourde, sinon pénultième
    si lourde, sinon antépénultième."""
    n = len(sylls)
    if n <= 1:
        return 0
    if weight(sylls[-1]) >= 3:
        return n - 1
    if weight(sylls[-2]) >= 2 or n == 2:
        return n - 2
    return n - 3


def render(sylls):
    k = stressed_index(sylls)
    out = []
    for idx, s in enumerate(sylls):
        out += [c[1] for c in s['onset']]
        if s['v'] is not None:
            # Comme espeak-ng : la marque d'accent se place juste avant la voyelle.
            out.append(('ˈ' if idx == k else '') + s['v'][1])
        out += [c[1] for c in s['coda']]
    text = ''.join(out)
    # Consonne doublée écrite en plusieurs signes (dʒ, s̪, t̪, dˤ) : on garde « ː ».
    for c in ('dʒ', 's̪', 't̪', 'dˤ'):
        text = text.replace(c + c, c + 'ː')
    return text


def phonemize(text):
    """Texte arabe vocalisé -> chaîne de phonèmes pour Piper."""
    out = []
    after_vowel = False
    for token in re.findall(r'[^\s،,.!؟?؛]+|[،,.!؟?؛]', text):
        if token in PUNCT:
            out.append(PUNCT[token])
            after_vowel = False
            continue
        segs = word_segments(token, after_vowel)
        if after_vowel and re.match('[اٱ]ل', re.sub('[^\u0621-\u064a]', '', token)) and out[-1].endswith('ː'):
            # Voyelle longue suivie de l'article : elle s'abrège (إِلَى الْمَدْرَسَةِ -> ʔila lmadrasati).
            out[-1] = out[-1][:-1]
        if out and out[-1] not in PUNCT.values():
            out.append(' ')
        elif out:
            out.append(' ')
        out.append(render(syllables(segs)))
        after_vowel = bool(segs) and segs[-1][0] == 'V'
    return ''.join(out).strip()


if __name__ == '__main__':
    for arg in sys.argv[1:]:
        print(arg, '\t', phonemize(arg))
