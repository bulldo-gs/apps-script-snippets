# Liednummern aus einer Tabelle in OpenLP übernehmen

Auf dem gedruckten Blatt steht **007**. Steht nach dem Import in OpenLP auch **007**, und bleibt die Nummer aus der alten Ausgabe erhalten? Diese Übung lässt sich mit zwei frei weitergebbaren Beispieldateien in einer leeren Übungsbibliothek durchführen.

1. Lade den [Übungssatz als ZIP-Datei](https://raw.githubusercontent.com/bulldo-gs/apps-script-snippets/b4c8bab88ce019cf624442d658ae5a1f674a9ff4/examples/songbook-index/songbook-index-kit.zip) herunter und entpacke ihn. Öffne die Datei `examples/songbook-index.xlsx` in einem Tabellenprogramm. Im Blatt *Index* steht bei `river.xml` die Nummer **007** und bei `lantern.xml` die Nummer **12b**. Kopiere die drei Spalten einschließlich der Überschriften. Kontrolliere vorher, dass die führenden Nullen sichtbar sind.
2. Öffne `Songbook.html` im Browser und füge den kopierten Bereich ein. Wähle beide XML-Dateien aus `examples/source/` aus. Klicke auf *Prepare numbered copies*. Speichere die beiden neuen Dateien in einem eigenen Ordner. Die Originale tragen dieselben Dateinamen.
3. Öffne in der Übungsbibliothek von OpenLP *Datei → Importieren → Lied*. Wähle das OpenLyrics-Format. Füge die beiden **neuen** XML-Dateien hinzu und starte den Import.
4. Öffne *River at Dusk* im Liededitor und sieh bei den Liederbüchern nach. *Previous edition* soll weiterhin die Nummer **2** haben, *Evening & Echoes* die Nummer **007**. Prüfe auch *Lantern & bell*. Hier lautet die neue Nummer **12b**.

Zur Auswertung: Was würde bei diesem Versuch anders aussehen, wenn jemand versehentlich die beiden Originaldateien importiert? Die Antwort lässt sich ohne eine zweite Installation prüfen: Öffne `examples/source/river.xml` in einem Texteditor und suche nach dem alten und dem neuen Liederbuchnamen.

Die beiden Übungslieder stammen von bulldo.gs und sind im mitgelieferten Übungssatz zur Weitergabe freigegeben. Die Anleitung bezieht sich auf den OpenLyrics-Import in OpenLP 3.1.7.
