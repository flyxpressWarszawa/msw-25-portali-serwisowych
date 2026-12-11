# MSW — 25 portali serwisowych

Publiczny katalog GitHub Pages: https://flyxpresswarszawa.github.io/msw-25-portali-serwisowych/

25 tematów, każdy z ofertą, opisem objawów i poradnikiem przygotowania zgłoszenia. Wszystkie witryny są częścią jednego projektu i jednej mapy `sitemap.xml` (76 adresów). Treści są kwalifikacją serwisu; zakres pracy wymaga potwierdzenia po rozpoznaniu urządzenia.

Źródła do przebudowy są w `generator/portale.tsv`, `generator/details.tsv` i `generator/build.py`. Po zmianie danych uruchom skrypt w katalogu `generator`, a zawartość `generator/dist/` skopiuj do korzenia repozytorium i opublikuj commit.

Osadzony formularz MSW może zablokować wysyłkę w ramce GitHub Pages. Każdy portal zawiera bezpośredni przycisk otwierający pełny formularz bez parametru `source`; niezatwierdzone tokeny źródła blokują pola. Zapis zgłoszenia do bazy nie został tu przetestowany.
