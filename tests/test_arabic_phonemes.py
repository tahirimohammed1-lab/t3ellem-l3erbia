"""Tests de tools/arabic_phonemes.py : python3 -m unittest discover tests"""
import os, sys, unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools'))
from arabic_phonemes import phonemize  # noqa: E402


class ArabicPhonemes(unittest.TestCase):
    def check(self, text, expected):
        self.assertEqual(phonemize(text), expected, text)

    def test_lettres_solaires_et_chadda(self):
        # espeak-ng disait « ʔaʃʃmsˈu » : la voyelle après la chadda disparaissait.
        self.check('الشَّمْسُ صَفْرَاء', 'ʔaʃʃˈamsu s̪a.frˈaːʔ')
        self.check('السَّيَّارَةُ', 'ʔassajjˈaːratu')
        self.check('أُحِبُّ', 'ʔuħˈibbu')

    def test_lettre_lunaire(self):
        self.check('الْقَمَرُ', 'ʔalqˈamaru')

    def test_ta_marbuta_a_la_pause(self):
        self.check('بَطَّة', 'bˈat̪ːa.h')
        self.check('تُفَّاحَةً', 'tuffˈaːħatan')

    def test_voyelles_longues_et_diphtongues(self):
        self.check('أُمِّي', 'ʔˈummiː')
        self.check('كُرْسِيّ', 'kˈursiː')
        self.check('بَيْت', 'bˈait')
        self.check('مَوْز', 'mˈauz')
        self.check('هٰذَا', 'hˈaːðaː')

    def test_tashkil_respecte(self):
        # Le diacritiseur de Piper changeait مِقَصّ en مُقَص.
        self.check('مِقَصّ', 'miqˈas̪ː')

    def test_liaison(self):
        self.check('بِالْكُرَةِ', 'bilkˈurati')
        self.check('أَنَا أَشْرَبُ الْحَلِيبَ', 'ʔˈanaː ʔˈaʃrabu lħalˈiːba')
        self.check('مَرْحَبًا، أَنَا', 'mˈarħaban, ʔˈanaː')


if __name__ == '__main__':
    unittest.main()
