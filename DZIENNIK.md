# Dziennik projektu – Planer przestrzeni

Stan na: 2026-12-09. Plik dla kolejnych sesji pracy: co jest zrobione, jak działa, ustalenia z właścicielem.

## Gdzie co jest
- **Strona (GitHub Pages):** https://happychocolat3.github.io/Planer-przestrzeni/ – publikuje się sama po pushu na
  domyślną gałąź (`ccr-82332a29-kpr4yy`, gałęzi `main` nie ma). Workflow: `.github/workflows/pages.yml`.
  Pages ustawione na źródło „GitHub Actions” (nie „Deploy from a branch” – to psuło stronę).
- **Uruchomienie lokalne:** `npm ci && npm run dev`, budowa `npm run build` (Vite, three.js 0.187, bez frameworka).

## Ustalenia z właścicielem
- Odpowiedzi po polsku, **krótko**; ograniczać testy i zrzuty do minimum (prośba o mniejsze zużycie).
- **Prywatny plan mieszkania właściciela NIE trafia do publicznego repo** (dane mieszkania tylko w prywatnym pliku
  właściciela; szablon `b2m2` w kodzie celowo bez pliku – pozycja menu się chowa).
- Katalogi IKEA/BRW/Agata: nie kopiujemy (prawa autorskie, brak otwartego dostępu). Zamiast tego otwarte modele CC0.
- Modele dla kota: brak sensownych otwartych (CC0) – zrobione własne, parametryczne.

## Funkcje (skrót)
- Widok 3D i rzut 2D, poziomy (parter/antresola) z osobną wysokością ścian, pomieszczenia (wielokąty, nazwy, pola).
- Plan z JPG/PNG/PDF jako podkład (kalibracja skali, przesuwanie), rysowanie ścian i pomieszczeń, otwory drzwi/okien.
- „🤖 Rozpoznaj plan” – Claude (Anthropic SDK, `claude-opus-5-5`, structured outputs, klucz API użytkownika w przeglądarce)
  → ściany, otwory, pomieszczenia, wyposażenie, skosy, okna dachowe, otwory w stropie, kalibracja podkładu.
  Nieprzetestowane na prawdziwym API (brak klucza/sieci w sesji) – sprawdzone na odpowiedzi testowej.
- Katalog ~110 mebli parametrycznych pogrupowanych wg rodzaju, z miniaturkami renderowanymi w tle (`src/thumbs.js`,
  cache w localStorage, wersja `VER`). Przy zaznaczonym meblu klik w miniaturkę tej samej grupy **zamienia model**
  (tył zostaje przy ścianie, kolory zostają), „+” dodaje nowy.
- Style (listy wyboru w Konfiguracji): kanapa rozkładana (7 stylów, 3 mechanizmy, złożona/rozłożona), biurko narożne
  (7 stylów), półka ścienna (5 stylów).
- Kolory/materiały/wzory (14 wzorów) dla każdej części, kod #RRGGBB, „Moje wykończenia” (localStorage + projekt),
  „W całym projekcie”. Uchwyty: 9 typów, 10 wykończeń.
- Dwuklik na meblu otwiera drzwi (zawiasy), klapy i szuflady (ze skrzynką) – tylko podgląd (`viewer.openSet`).
- Lustra z odbiciem (Reflector), elementy `wallMount` przyklejane do ściany; przeciąganie po powierzchni ściany
  (bok + wysokość w 3D), nie przechodzą przez ścianę.
- Biblioteka 201 modeli CC0 (Kenney 140, KayKit 53, Quaternius 8) w `public/models`, okno „📦 Meble 3D”; Poly Haven na żądanie.
- Grafika: zaokrąglone krawędzie (RoundedBoxGeometry w `boxGeo`), słońce z boku, NeutralToneMapping, listwy przypodłogowe (parametr ściany `skirt`), pora dnia (`viewer.setTimeOfDay`, lampy świecą wieczorem/w nocy, localStorage `planer-time`).
- Interfejs: menu Projekt / Plan i ściany / Dodaj; prosty panel z przełącznikiem „Więcej opcji”; zwijane sekcje
  (stan w localStorage `planer-folds`); motyw jasny/ciemny; wysoka jakość obrazu (GTAO + MSAA, przełącznik w Widok).

## Architektura (src/)
- `main.js` – interfejs (katalog, panel, menu, AI, biblioteka, szablony), `scene.js` – scena, kamery, poziomy, ściany
  z otworami, narzędzia, przeciąganie, animacja frontów, jakość obrazu.
- `furniture.js` – katalog bazowy, fronty (`addFront` = ruchoma grupa z `userData.openable`), lustra (`mirrorMesh`),
  `catalog2.js` / `catalog3.js` / `catalog4.js` – kolejne meble (dopisują się do `CATALOG`; import w `main.js`).
- `materials.js` – materiały proceduralne + wzory, `geometry.js` – bryły z UV w skali świata.
- `state.js` – projekt, historia, migracja, `assets.js` – duże pliki w IndexedDB, `planimport.js` – obraz/PDF,
  `ai.js` + `planBuild.js` – rozpoznawanie i budowa modelu, `polyhaven.js`, `thumbs.js`.
- Dodając mebel: wpis w `CATALOG` (label, cat, icon, dims, slots, params, build), dodać typ do `CAT_GROUPS` w `main.js`;
  wiszący – `wallMount: true`.

## Możliwe dalsze kroki (niezrobione)
- Mebel ze sklepu z linkiem i ceną + lista zakupów z sumą (zaproponowane, nie wybrane).
- Więcej list „Styl” dla szaf, łóżek, stołów; przycisk „Typowe wymiary” dla kolejnych mebli.
- Test rozpoznawania planu na prawdziwym kluczu API.
