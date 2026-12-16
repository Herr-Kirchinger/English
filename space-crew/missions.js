/* Space Crew – aktuelle Missionen (diese Datei wird wöchentlich ausgetauscht)
   Jede Mission braucht eine NEUE id, sonst gilt sie als schon gespielt.
   Gastgeber der Planeten: Englisch = Blip (spricht nur Englisch), Musik = Oki, Mathe = Bolt.
   Fehlt ein Planet hier, steht dort „Bald gibt's hier eine Mission!“.

   Schritt-Typen:
     choose  – prompt, options [{text} oder {img}], answer (Index, 0 = erste), fixed: true = Reihenfolge nicht mischen, img: Bild über den Antworten
     listen  – word (wird vorgelesen), options [{img}], answer   (Englisch: Gerätestimme)
     spell   – word, img (Buchstaben antippen)
     compare – a, b, answer ('<' | '=' | '>')
     input   – prompt, task mit [] für jedes Eingabefeld, answers [Zahlen]   (Komma: 2,15 → 2.15)
     measure – mm (Länge des Bauteils), answers [cm, mm]
     order   – items, order (Indizes von kurz nach lang)
   Spiel-Schritte (aus spiele.js): catch · build · memory · hear · fill · compose – Beschreibung steht dort.
   Englisch-Mission: visual 'tasche' (Schulranzen füllt sich) · Mathe: visual 'rakete' · Musik: visual 'planet' (Melodia wird bunt)
   stage/stageIntro: Beginn eines neuen Bauabschnitts · story: eigene Story-Karte vor dem Kapitel · tip: Hilfe, wenn die Antwort falsch ist
   locked: true = Planet ist gesperrt (Mission bleibt gespeichert, kann später wieder freigeschaltet werden)
   studio: true = nach der Mission gibt es das Lied-Studio (eigenes Lied anhören und ändern) */
window.MISSIONS = {
  english: {
    id: 'en-school-things-blip2', lang: 'en', title: "Blip's first school day", bonus: 10, visual: 'tasche',
    finale: 'Yippee! My schoolbag is full!',
    outro: 'Thank you, space friend! Now I am ready for Earth school. You are an English star!',
    steps: [
      { stage: 'Part 1 · The star shower',
        story: "Hello! I'm Blip. Today is my first day at Earth school! But oh no – my school things are flying in space! Listen and catch them!",
        stageIntro: 'Listen and catch the right thing!',
        type: 'catchword', targets: ['ruler', 'scissors', 'rubber'], pool: ['ruler', 'scissors', 'rubber', 'pencil', 'pen', 'book', 'sharpener', 'glue stick', 'pencil case', 'schoolbag'] },
      { type: 'catchword', targets: ['glue stick', 'sharpener', 'pencil case'], say: 'More things in space! Listen and catch!',
        pool: ['glue stick', 'sharpener', 'pencil case', 'pencil', 'pen', 'book', 'ruler', 'scissors', 'rubber', 'schoolbag'] },

      { stage: "Part 2 · What's missing?",
        story: 'Now my things are on my desk. But Robo, my funny robot, takes one thing away! Look carefully. Then say: What is missing?',
        stageIntro: 'Look at all the things. Then tap: I am ready!',
        type: 'missing', items: ['pencil', 'ruler', 'book', 'scissors', 'rubber', 'pen'], missing: 'ruler', extra: ['sharpener', 'glue stick', 'pencil case', 'schoolbag'] },
      { type: 'missing', items: ['sharpener', 'glue stick', 'pencil case', 'book', 'pen', 'schoolbag'], missing: 'glue stick', extra: ['ruler', 'scissors', 'rubber', 'pencil'], say: 'Robo is back! Look carefully.' },
      { type: 'missing', items: ['pencil', 'pen', 'rubber', 'sharpener', 'scissors', 'ruler'], missing: 'pen', extra: ['book', 'glue stick', 'pencil case', 'schoolbag'], say: 'Last time! This one is tricky.' },

      { stage: 'Part 3 · Letter soup',
        story: 'I need name labels for my things. But the letters are all mixed up! Can you spell the words?',
        stageIntro: 'Tap the letters in the right order.',
        type: 'spell', word: 'ruler', img: 'img/en-ruler.png', prompt: 'Spell it.', tip: 'Which letter comes next? Tap Listen.' },
      { type: 'spell', word: 'pencil', img: 'img/en-pencil.png', prompt: 'Spell it.', tip: 'Which letter comes next? Tap Listen.' },
      { type: 'spell', word: 'scissors', img: 'img/en-scissors.png', prompt: 'Spell it.', tip: 'Tricky! Listen again: s – c – i …', say: 'A tricky one!' },

      { stage: 'Part 4 · The colour lab',
        story: 'Earth school things are so colourful! In my colour lab you can paint them. Read the sentence. Then tap the colour and the thing.',
        stageIntro: 'First tap the colour. Then tap the thing.',
        type: 'paint', items: ['ruler', 'pencil', 'book', 'rubber', 'scissors'],
        sentences: [{ s: 'The ruler is blue.', w: 'ruler', c: 'blue' }, { s: 'The book is red.', w: 'book', c: 'red' }, { s: 'The pencil is yellow.', w: 'pencil', c: 'yellow' }] },
      { type: 'paint', items: ['pen', 'sharpener', 'glue stick', 'pencil case', 'schoolbag'], say: 'More colours!',
        sentences: [{ s: 'The schoolbag is green.', w: 'schoolbag', c: 'green' }, { s: 'The pen is purple.', w: 'pen', c: 'purple' }, { s: 'The sharpener is orange.', w: 'sharpener', c: 'orange' }] },

      { stage: 'Part 5 · The sentence machine',
        story: 'I want to talk like an Earth kid! My sentence machine is broken. Put the words in the right order!',
        stageIntro: 'Look at the picture. Make two sentences.',
        type: 'sentence', w: 'ruler', c: 'blue' },
      { type: 'sentence', w: 'pencil case', c: 'pink', extra: ['red.'], say: 'Careful – one word is too much!' },
      { type: 'sentence', w: 'scissors', c: 'green', extra: ['ruler.', 'blue.'], say: 'Super tricky now!' },

      { stage: 'Part 6 · Listen and find',
        story: 'My friends at school show me their things. Listen carefully. Which thing is it – and which colour?',
        stageIntro: 'Listen. Then tap the right picture.',
        type: 'hearpick', options: [{ w: 'pencil case', c: 'green' }, { w: 'pencil case', c: 'red' }, { w: 'pencil', c: 'green' }, { w: 'book', c: 'yellow' }] },
      { type: 'hearpick', options: [{ w: 'rubber', c: 'pink' }, { w: 'ruler', c: 'pink' }, { w: 'rubber', c: 'blue' }, { w: 'sharpener', c: 'pink' }], say: 'Listen again!' },
      { type: 'hearpick', options: [{ w: 'glue stick', c: 'orange' }, { w: 'glue stick', c: 'purple' }, { w: 'scissors', c: 'orange' }, { w: 'pen', c: 'brown' }], say: 'The last one!' },

      { stage: 'Finale · Show and tell',
        story: "Now it's your turn! Show me three things from YOUR pencil case. Choose the thing and the colour – and I say the sentences!",
        stageIntro: 'Tap a thing. Then tap its colour.',
        type: 'showtell', need: 3, items: ['pencil', 'pen', 'rubber', 'ruler', 'sharpener', 'scissors', 'glue stick', 'pencil case', 'book', 'schoolbag'] }
    ]
  },
  music: {
    id: 'mu-notenwerte-melodia', lang: 'de', title: 'Okis stiller Planet', bonus: 10, visual: 'planet', studio: true,
    finale: 'Hörst du das? Dein Lied klingt über ganz Melodia!',
    outro: 'Danke, Crew-Mitglied! Melodia hat seine Musik zurück. Du bist jetzt ein echter Noten-Profi! Im Lied-Studio kannst du dein Lied jederzeit anhören.',
    steps: [
      // ---- Kapitel 1: Noten erkennen ----
      { stage: 'Kapitel 1 · Der Noten-Schauer',
        story: 'Hallo, ich bin Oki! Ein Kometen-Sturm ist über Planet Melodia gefegt und hat alle meine Noten weggeweht. Jetzt ist es hier ganz still … Hilfst du mir, die Musik zurückzuholen? Schau mal: Da oben fliegen die Noten durchs All!',
        stageIntro: 'Tippe nur die ganzen Noten an – dann fange ich sie ein!',
        type: 'catch', target: 'w', need: 5, prompt: 'Fang 5 ganze Noten!', hint: 'leerer Notenkopf, kein Hals' },
      { type: 'catch', target: 'h', need: 5, prompt: 'Fang 5 halbe Noten!', hint: 'leerer Notenkopf mit Hals', say: 'Super! Jetzt kommen die halben Noten.' },
      { type: 'catch', target: 'q', need: 5, prompt: 'Fang 5 Viertelnoten!', hint: 'ausgemalter Notenkopf mit Hals', say: 'Und jetzt die Viertelnoten!' },
      // ---- Kapitel 2: Merkmale (Notenkopf, Hals) ----
      { stage: 'Kapitel 2 · Die Noten-Werkstatt',
        story: 'Oh nein! Beim Sturm sind viele Noten kaputtgegangen. In meiner Werkstatt bauen wir neue. Du stellst die Schalter ein: Ist der Notenkopf leer oder ausgemalt? Hat die Note einen Hals?',
        stageIntro: 'Bau mir eine ganze Note!',
        type: 'build', target: 'w', prompt: 'Bau eine ganze Note.' },
      { type: 'build', target: 'q', prompt: 'Bau eine Viertelnote.', say: 'Jetzt brauche ich eine Viertelnote.' },
      { type: 'build', target: 'h', prompt: 'Bau eine halbe Note.', say: 'Und eine halbe Note, bitte!' },
      { type: 'build', target: 'q', riddle: true, prompt: 'Rätsel: Ich klinge nur 1 Schlag lang. Bau mich!', say: 'Jetzt wird es knifflig: ein Rätsel!' },
      { type: 'build', target: 'w', riddle: true, prompt: 'Rätsel: Ich klinge 4 Schläge lang. Bau mich!', say: 'Noch ein Rätsel!' },
      // ---- Kapitel 3: Name und Dauer zuordnen ----
      { stage: 'Kapitel 3 · Das Noten-Memory',
        story: 'Die neuen Noten müssen in die richtigen Kisten. Aber die Schilder sind durcheinandergeflogen! Spielen wir Memory: Finde immer zwei Karten, die zusammengehören.',
        stageIntro: 'Finde immer eine Note und ihren Namen!',
        type: 'memory', pairs: 'name', prompt: 'Finde Note und Name!' },
      { type: 'memory', pairs: 'beats', prompt: 'Finde Note und Schläge!', say: 'Jetzt wird es kniffliger: Wie lange klingt jede Note?' },
      // ---- Kapitel 4: Dauer hören ----
      { stage: 'Kapitel 4 · Der Funkspruch',
        story: 'Piep, piep! Mein Funkgerät empfängt Musik aus dem All. Meine Noten-Freunde senden mir Rhythmen! Hör genau hin: Wie viele Töne sind es – und wie lange klingt jeder?',
        stageIntro: 'Hör genau hin: Welche Noten waren das?',
        type: 'hear', rhythm: ['w'], options: [['w'], ['h', 'h'], ['q', 'q', 'q', 'q']] },
      { type: 'hear', rhythm: ['h', 'h'], options: [['h', 'h'], ['w'], ['h', 'q', 'q']], say: 'Noch ein Funkspruch!' },
      { type: 'hear', rhythm: ['q', 'q', 'q', 'q'], options: [['q', 'q', 'q', 'q'], ['h', 'h'], ['q', 'q', 'h']], say: 'Da kommt der nächste!' },
      { type: 'hear', rhythm: ['h', 'q', 'q'], options: [['h', 'q', 'q'], ['q', 'q', 'h'], ['q', 'h', 'q']], say: 'Achtung, jetzt wird es schwerer!' },
      { type: 'hear', rhythm: ['q', 'q', 'h'], options: [['q', 'q', 'h'], ['h', 'q', 'q'], ['h', 'h']], say: 'Der letzte Funkspruch!' },
      // ---- Kapitel 5: Schläge zusammensetzen ----
      { stage: 'Kapitel 5 · Energie für den Klangturm',
        story: 'Alle Noten sind zurück! Jetzt braucht mein Klangturm Energie. Jeder Energie-Streifen hat 4 Schläge. Du musst ihn genau voll machen – nicht zu wenig und nicht zu viel!',
        stageIntro: 'Tippe unten auf die Noten.',
        type: 'fill', count: 2, prompt: 'Füll den Streifen mit genau 2 Noten.' },
      { type: 'fill', count: 1, prompt: 'Füll den Streifen mit genau 1 Note.', say: 'Jetzt mit einer einzigen Note!' },
      { type: 'fill', count: 4, prompt: 'Füll den Streifen mit genau 4 Noten.', say: 'Jetzt mit 4 Noten!' },
      { type: 'fill', count: 3, prompt: 'Füll den Streifen mit genau 3 Noten.', say: 'Und jetzt mit 3 Noten. Probier aus!' },
      { type: 'fill', count: 3, pre: ['q', 'q'], prompt: 'Welche EINE Note macht den Streifen voll?', say: 'Das letzte Energie-Rätsel!',
        tip: 'Nur EINE Note dazu! 2 Schläge sind frei – welche Note klingt 2 Schläge lang?' },
      // ---- Finale: eigenes Lied ----
      { stage: 'Finale · Dein Lied für Melodia',
        story: 'Der Klangturm hat wieder volle Energie! Jetzt fehlt nur noch das Wichtigste: ein Lied. Komponiere dein eigenes Lied aus 4 Streifen. Wähl einen Ton-Kristall und tippe auf die Noten. Dann schicken wir dein Lied über den ganzen Planeten!',
        stageIntro: 'Wähl einen Ton-Kristall und tippe auf eine Note.',
        type: 'compose', bars: 4, prompt: 'Dein Lied für Melodia' }
    ]
  },
  maths: {
    id: 'ma-laengen-mondflug', lang: 'de', title: 'Bolts Mondflug', bonus: 10, visual: 'rakete',
    finale: 'Drei – zwei – eins – START! Die Rakete fliegt zum Mond!',
    outro: 'PIEP PIEP! Wir sind auf dem Mond gelandet! Ohne deine genauen Längen hätte ich das nie geschafft. Du bist ein echter Längen-Profi!',
    steps: [
      // ---- Kapitel 1: Längen erkennen (gleich lang? länger?) ----
      { stage: 'Kapitel 1 · Der Meteoriten-Schauer',
        story: 'Piep! Ich bin Bolt. Morgen wollte ich zum Mond fliegen – aber ein Meteoriten-Schauer hat meine Rakete zerlegt! Jetzt fliegen die Bauteile überall herum. Auf jedem steht seine Länge. Fang nur die Teile, die ich brauche!',
        stageIntro: 'Ich brauche Teile, die genau 1 m lang sind. Achtung – manche sehen nur so aus!',
        type: 'catchx', prompt: 'Fang 5 Teile, die genau 1 m lang sind!', hint: '1 m = 100 cm', need: 5,
        items: [{ t: '100 cm', ok: true }, { t: '1 m', ok: true }, { t: '1,00 m', ok: true }, { t: '1000 mm', ok: true },
          { t: '10 cm', tip: '10 cm ist viel kürzer als 1 m. 1 m hat 100 cm!' }, { t: '1,10 m', tip: '1,10 m = 110 cm – das ist 10 cm zu lang.' },
          { t: '110 cm', tip: '110 cm = 1 m 10 cm – zu lang!' }, { t: '0,10 m', tip: '0,10 m = 10 cm – viel zu kurz!' }, { t: '10 mm', tip: '10 mm sind nur 1 cm!' }] },
      { type: 'catchx', prompt: 'Fang 5 Teile, die länger als 1 m sind!', hint: 'länger als 100 cm', need: 5, say: 'Jetzt brauche ich lange Stangen – länger als 1 m!',
        items: [{ t: '1,05 m', ok: true }, { t: '150 cm', ok: true }, { t: '2 m', ok: true }, { t: '1 m 1 cm', ok: true }, { t: '101 cm', ok: true },
          { t: '99 cm', tip: '99 cm – da fehlt noch 1 cm bis 1 m!' }, { t: '0,95 m', tip: '0,95 m = 95 cm. Das ist kürzer als 1 m.' },
          { t: '100 cm', tip: '100 cm sind genau 1 m – nicht länger!' }, { t: '0,50 m', tip: '0,50 m = 50 cm – das ist nur ein halber Meter.' }] },
      { type: 'catchx', prompt: 'Fang 4 Teile, die genau 2,05 m lang sind!', hint: '2,05 m = 2 m 5 cm', need: 4, say: 'Jetzt wird es knifflig! Ich brauche Teile mit genau 2,05 m.',
        items: [{ t: '205 cm', ok: true }, { t: '2 m 5 cm', ok: true }, { t: '2,05 m', ok: true },
          { t: '2,50 m', tip: '2,50 m = 250 cm. Gesucht sind 205 cm!' }, { t: '250 cm', tip: '250 cm = 2,50 m – das ist zu lang.' },
          { t: '2 m 50 cm', tip: '2 m 50 cm = 2,50 m. Gesucht ist 2 m 5 cm!' }, { t: '205 mm', tip: 'Falle! 205 mm sind nur 20 cm 5 mm.' }, { t: '25 cm', tip: '25 cm ist viel zu kurz.' }] },

      // ---- Kapitel 2: genau messen ----
      { stage: 'Kapitel 2 · Die Mess-Station',
        story: 'Super, die Teile sind wieder da! Aber die Beschriftung ist beim Sturm abgegangen. Miss jedes Teil ganz genau – in cm und mm. Vorsicht: Nicht jedes Teil liegt bei der 0!',
        stageIntro: 'Das erste Teil liegt brav bei 0. Wie lang ist es?',
        type: 'gauge', start: 0, end: 47, prompt: 'Wie lang ist die Schraube?' },
      { type: 'gauge', start: 20, end: 73, prompt: 'Wie lang ist das Rohr?', say: 'Hoppla! Dieses Teil fängt bei 2 cm an.',
        tip: 'Das Rohr geht von 2 cm bis 7 cm 3 mm. Wie viele cm und mm sind das?' },
      { type: 'gauge', start: 35, end: 96, prompt: 'Wie lang ist die Stange?', say: 'Und das hier? Schau genau, wo es anfängt!',
        tip: 'Anfang: 3 cm 5 mm. Ende: 9 cm 6 mm. Zähl die Striche dazwischen.' },
      { type: 'gauge', start: 12, end: 100, task: '[] mm', prompt: 'Wie lang ist das Kabel – nur in mm?', say: 'Profi-Aufgabe: Gib die Länge nur in mm an!',
        tip: 'Von 1 cm 2 mm bis 10 cm. Rechne alles in mm: 100 mm − 12 mm.' },

      // ---- Kapitel 3: vergleichen ----
      { stage: 'Kapitel 3 · Das Ersatzteil-Lager',
        story: 'Im Ersatzteil-Lager herrscht Chaos! Alle Stangen liegen durcheinander. Sortier sie in die richtigen Kisten. Mein Profi-Tipp: Rechne alles in cm um!',
        stageIntro: 'Tipp auf die richtige Kiste für jede Stange.',
        type: 'bins', prompt: 'In welche Kiste gehört die Stange?', bins: ['kürzer als 1 m', 'genau 1 m', 'länger als 1 m'],
        items: [{ t: '98 cm', b: 0, tip: '98 cm – da fehlen 2 cm bis 1 m.' }, { t: '1,00 m', b: 1, tip: '1,00 m sind genau 100 cm.' },
          { t: '1,20 m', b: 2, tip: '1,20 m = 120 cm – mehr als 100 cm.' }, { t: '0,99 m', b: 0, tip: '0,99 m = 99 cm.' },
          { t: '100 cm', b: 1, tip: '100 cm = 1 m.' }, { t: '1 m 2 cm', b: 2, tip: '1 m 2 cm = 102 cm.' },
          { t: '1000 mm', b: 1, tip: '10 mm = 1 cm, also 1000 mm = 100 cm = 1 m.' }, { t: '90 cm', b: 0, tip: '90 cm sind weniger als 100 cm.' }] },
      { type: 'bins', prompt: 'In welche Kiste gehört die Stange?', bins: ['unter 50 cm', '50 cm bis 1 m', 'über 1 m'], say: 'Neue Kisten! Lies genau, was draufsteht.',
        items: [{ t: '0,45 m', b: 0, tip: '0,45 m = 45 cm.' }, { t: '0,55 m', b: 1, tip: '0,55 m = 55 cm.' }, { t: '480 mm', b: 0, tip: '480 mm = 48 cm.' },
          { t: '1,05 m', b: 2, tip: '1,05 m = 105 cm.' }, { t: '75 cm', b: 1, tip: '75 cm liegt zwischen 50 cm und 1 m.' }, { t: '1 m 50 cm', b: 2, tip: '1 m 50 cm = 150 cm.' },
          { t: '49 cm', b: 0, tip: '49 cm – knapp unter 50 cm!' }, { t: '0,90 m', b: 1, tip: '0,90 m = 90 cm.' }] },

      // ---- Kapitel 4: ergänzen ----
      { stage: 'Kapitel 4 · Die Kabel-Kupplung',
        story: 'Meine Kabel sind zerrissen! Ich kann sie wieder zusammenstecken – aber jedes Kabel muss genau die richtige Länge haben. Finde immer zwei Stücke, die zusammen passen!',
        stageIntro: 'Tipp zwei Stücke an, die zusammen genau 1 m ergeben.',
        type: 'pairs', prompt: 'Welche zwei Stücke ergeben genau 1 m?', target: 100, targetT: '1 m',
        cards: [{ t: '30 cm', v: 30 }, { t: '0,70 m', v: 70 }, { t: '45 cm', v: 45 }, { t: '550 mm', v: 55 }, { t: '0,15 m', v: 15 }, { t: '85 cm', v: 85 }, { t: '0,08 m', v: 8 }, { t: '92 cm', v: 92 }] },
      { type: 'pairs', prompt: 'Welche zwei Stücke ergeben genau 2 m?', target: 200, targetT: '2 m', say: 'Die langen Kabel müssen genau 2 m haben!',
        cards: [{ t: '1,50 m', v: 150 }, { t: '50 cm', v: 50 }, { t: '125 cm', v: 125 }, { t: '0,75 m', v: 75 }, { t: '1 m 40 cm', v: 140 }, { t: '60 cm', v: 60 }, { t: '0,05 m', v: 5 }, { t: '1,95 m', v: 195 }] },

      // ---- Kapitel 5: Fehler finden ----
      { stage: 'Kapitel 5 · Fehler im Bauplan',
        story: 'Oh je! Mein Roboter-Kollege hat den Bauplan abgeschrieben – und dabei Fehler gemacht. Mit falschen Längen fällt die Rakete auseinander! Finde alle falschen Zeilen.',
        stageIntro: 'Tipp auf alle falschen Zeilen. Dann auf „Prüfen“.',
        type: 'detective', prompt: 'Welche Zeilen sind falsch?',
        rows: [{ t: '3 m 4 cm = 3,4 m', fix: '3,04 m' }, { t: '56 mm = 5 cm 6 mm', ok: true }, { t: '2,30 m = 230 cm', ok: true },
          { t: '8 cm = 800 mm', fix: '80 mm' }, { t: '1 km = 1000 m', ok: true }, { t: '0,60 m = 6 cm', fix: '60 cm' }] },
      { type: 'detective', prompt: 'Welche Vergleiche sind falsch?', say: 'Auch bei den Vergleichen hat er geschummelt!',
        rows: [{ t: '1,20 m > 102 cm', ok: true }, { t: '45 mm < 4 cm', fix: '45 mm > 4 cm' }, { t: '2 m = 200 cm', ok: true },
          { t: '0,08 m > 70 cm', fix: '0,08 m < 70 cm' }, { t: '3,05 m < 350 cm', ok: true }, { t: '1 m 9 cm = 1,90 m', fix: '1 m 9 cm = 1,09 m' }] },

      // ---- Kapitel 6: zusammensetzen ----
      { stage: 'Kapitel 6 · Die Stangen-Werkstatt',
        story: 'Jetzt baue ich das Startgerüst. Dafür brauche ich Stangen mit ganz genauer Länge. Setz sie aus Stücken zusammen – nicht zu kurz und nicht zu lang!',
        stageIntro: 'Tipp auf die Stücke. Nochmal tippen nimmt ein Stück wieder weg.',
        type: 'assemble', prompt: 'Baue eine Stange, die genau 1 m lang ist.', target: 100, targetT: '1 m',
        pieces: [{ t: '30 cm', v: 30 }, { t: '0,50 m', v: 50 }, { t: '20 cm', v: 20 }, { t: '45 cm', v: 45 }, { t: '0,35 m', v: 35 }] },
      { type: 'assemble', prompt: 'Baue genau 1,85 m – mit genau 3 Stücken!', target: 185, targetT: '1,85 m', count: 3, say: 'Jetzt mit genau 3 Stücken!',
        pieces: [{ t: '1 m', v: 100 }, { t: '0,50 m', v: 50 }, { t: '35 cm', v: 35 }, { t: '0,25 m', v: 25 }, { t: '60 cm', v: 60 }, { t: '0,75 m', v: 75 }] },
      { type: 'assemble', prompt: 'Baue genau 2,40 m – mit genau 4 Stücken!', target: 240, targetT: '2,40 m', count: 4, say: 'Die Profi-Stange: genau 4 Stücke!',
        pieces: [{ t: '1 m', v: 100 }, { t: '0,60 m', v: 60 }, { t: '45 cm', v: 45 }, { t: '0,35 m', v: 35 }, { t: '25 cm', v: 25 }, { t: '0,90 m', v: 90 }] },

      // ---- Kapitel 7: km und m ----
      { stage: 'Kapitel 7 · Der Weg zur Startrampe',
        story: 'Die Rakete ist fertig! Jetzt muss sie zur Startrampe gerollt werden. Es gibt drei Wege. Welcher ist am kürzesten? Denk dran: 1 km = 1000 m!',
        stageIntro: 'Rechne jeden Weg zusammen. Tipp auf den kürzesten.',
        type: 'route', prompt: 'Welcher Weg zur Startrampe ist am kürzesten?', from: 'Halle', to: 'Rampe', answer: 2,
        routes: [{ name: 'A', segs: ['1 km', '350 m'], stops: ['Krater'], total: '1350 m' },
          { name: 'B', segs: ['800 m', '400 m', '250 m'], stops: ['Turm', 'Tank'], total: '1450 m' },
          { name: 'C', segs: ['450 m', '450 m', '350 m'], stops: ['Brücke', 'Antenne'], total: '1250 m' }] },
      { type: 'input', say: 'Und wie viel kürzer ist er?', prompt: 'Weg C ist 1250 m lang, Weg B 1450 m. Um wie viele Meter ist Weg C kürzer?', task: '[] m', answers: [200],
        tip: '1450 m − 1250 m = ?' },

      // ---- Kapitel 8: Countdown (Sachaufgaben) ----
      { stage: 'Kapitel 8 · Countdown',
        story: 'Gleich geht es los! Der Kontrollturm funkt mir noch drei Rechen-Rätsel. Löse sie – dann zünden wir die Triebwerke! Mein Tipp: Rechne in cm.',
        stageIntro: 'Funkspruch 1 von 3:',
        type: 'input', prompt: 'Der Rumpf ist 1,45 m lang. Die Spitze ist 38 cm lang. Wie lang ist die Rakete zusammen?', task: '[] m', answers: [1.83],
        tip: '145 cm + 38 cm = 183 cm. Wie schreibt man das mit Komma?' },
      { type: 'input', say: 'Funkspruch 2 von 3:', prompt: 'Bolt hat 3 m Kabel. Er braucht 4 Stücke zu je 60 cm. Wie viel Kabel bleibt übrig?', task: '[] cm', answers: [60],
        tip: '4 · 60 cm = 240 cm. 300 cm − 240 cm = ?' },
      { type: 'input', say: 'Letzter Funkspruch!', prompt: 'Die Startrampe ist 2,30 m hoch. Die Rakete ist 65 cm höher. Wie hoch ist die Rakete?', task: '[] m', answers: [2.95],
        tip: '230 cm + 65 cm = 295 cm. Jetzt mit Komma!' }
    ]
  }
};
