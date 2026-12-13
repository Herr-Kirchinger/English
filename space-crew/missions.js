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
   "locked": true,
   "id": "en-school-things-blip",
   "lang": "en",
   "title": "Blip's schoolbag",
   "bonus": 10,
   "visual": "tasche",
   "intro": "Hello! I'm Blip. Tomorrow is my first day at Space School. But oh no – the space wind took my school things! Please help me find them.",
   "finale": "Yippee! My schoolbag is full!",
   "outro": "Thank you, space friend! Now I am ready for Space School. You are an English star!",
   "steps": [
    {
     "type": "listen",
     "word": "pencil",
     "options": [
      {
       "img": "img/en-pencil.png"
      },
      {
       "img": "img/en-ruler.png"
      },
      {
       "img": "img/en-sharpener.png"
      },
      {
       "img": "img/en-rubber.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully.",
     "stage": "Part 1 · Listen and find",
     "stageIntro": "Part 1: Listen! Which one is it? Tap the picture."
    },
    {
     "type": "listen",
     "word": "ruler",
     "options": [
      {
       "img": "img/en-ruler.png"
      },
      {
       "img": "img/en-glue-stick.png"
      },
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-scissors.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "listen",
     "word": "scissors",
     "options": [
      {
       "img": "img/en-scissors.png"
      },
      {
       "img": "img/en-sharpener.png"
      },
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-schoolbag.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "listen",
     "word": "book",
     "options": [
      {
       "img": "img/en-book.png"
      },
      {
       "img": "img/en-glue-stick.png"
      },
      {
       "img": "img/en-schoolbag.png"
      },
      {
       "img": "img/en-pencil.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "listen",
     "word": "rubber",
     "options": [
      {
       "img": "img/en-rubber.png"
      },
      {
       "img": "img/en-schoolbag.png"
      },
      {
       "img": "img/en-ruler.png"
      },
      {
       "img": "img/en-sharpener.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "listen",
     "word": "schoolbag",
     "options": [
      {
       "img": "img/en-schoolbag.png"
      },
      {
       "img": "img/en-rubber.png"
      },
      {
       "img": "img/en-pencil.png"
      },
      {
       "img": "img/en-sharpener.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "choose",
     "prompt": "sharpener",
     "options": [
      {
       "img": "img/en-sharpener.png"
      },
      {
       "img": "img/en-ruler.png"
      },
      {
       "img": "img/en-scissors.png"
      },
      {
       "img": "img/en-book.png"
      }
     ],
     "answer": 0,
     "tip": "Read the word again. Which picture is it?",
     "stage": "Part 2 · Read and find",
     "stageIntro": "Great! Now read the word. Find my thing!"
    },
    {
     "type": "choose",
     "prompt": "glue stick",
     "options": [
      {
       "img": "img/en-glue-stick.png"
      },
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-ruler.png"
      },
      {
       "img": "img/en-pen.png"
      }
     ],
     "answer": 0,
     "tip": "Read the word again. Which picture is it?"
    },
    {
     "type": "choose",
     "prompt": "pen",
     "options": [
      {
       "img": "img/en-pen.png"
      },
      {
       "img": "img/en-book.png"
      },
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-scissors.png"
      }
     ],
     "answer": 0,
     "tip": "Read the word again. Which picture is it?"
    },
    {
     "type": "choose",
     "prompt": "pencil case",
     "options": [
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-book.png"
      },
      {
       "img": "img/en-schoolbag.png"
      },
      {
       "img": "img/en-pen.png"
      }
     ],
     "answer": 0,
     "tip": "Read the word again. Which picture is it?"
    },
    {
     "type": "choose",
     "prompt": "ruler",
     "options": [
      {
       "img": "img/en-ruler.png"
      },
      {
       "img": "img/en-sharpener.png"
      },
      {
       "img": "img/en-rubber.png"
      },
      {
       "img": "img/en-book.png"
      }
     ],
     "answer": 0,
     "tip": "Read the word again. Which picture is it?"
    },
    {
     "type": "choose",
     "prompt": "pencil",
     "options": [
      {
       "img": "img/en-pencil.png"
      },
      {
       "img": "img/en-sharpener.png"
      },
      {
       "img": "img/en-pen.png"
      },
      {
       "img": "img/en-rubber.png"
      }
     ],
     "answer": 0,
     "tip": "Read the word again. Which picture is it?"
    },
    {
     "type": "choose",
     "prompt": "What colour is it?",
     "img": "img/en-sharpener.png",
     "options": [
      {
       "text": "red",
       "color": "#ef5350"
      },
      {
       "text": "blue",
       "color": "#42a5f5"
      },
      {
       "text": "green",
       "color": "#66bb6a"
      },
      {
       "text": "yellow",
       "color": "#ffd54f"
      }
     ],
     "answer": 0,
     "tip": "Look at the picture again. What colour is it?",
     "stage": "Part 3 · What colour is it?",
     "stageIntro": "My things have lovely colours. What colour is it?"
    },
    {
     "type": "choose",
     "prompt": "What colour is it?",
     "img": "img/en-book.png",
     "options": [
      {
       "text": "green",
       "color": "#66bb6a"
      },
      {
       "text": "red",
       "color": "#ef5350"
      },
      {
       "text": "pink",
       "color": "#f48fb1"
      },
      {
       "text": "blue",
       "color": "#42a5f5"
      }
     ],
     "answer": 0,
     "tip": "Look at the picture again. What colour is it?"
    },
    {
     "type": "choose",
     "prompt": "What colour is it?",
     "img": "img/en-glue-stick.png",
     "options": [
      {
       "text": "yellow",
       "color": "#ffd54f"
      },
      {
       "text": "orange",
       "color": "#ffa726"
      },
      {
       "text": "green",
       "color": "#66bb6a"
      },
      {
       "text": "blue",
       "color": "#42a5f5"
      }
     ],
     "answer": 0,
     "tip": "Look at the picture again. What colour is it?"
    },
    {
     "type": "choose",
     "prompt": "What colour is it?",
     "img": "img/en-pencil-case.png",
     "options": [
      {
       "text": "blue",
       "color": "#42a5f5"
      },
      {
       "text": "red",
       "color": "#ef5350"
      },
      {
       "text": "yellow",
       "color": "#ffd54f"
      },
      {
       "text": "pink",
       "color": "#f48fb1"
      }
     ],
     "answer": 0,
     "tip": "Look at the picture again. What colour is it?"
    },
    {
     "type": "choose",
     "prompt": "What colour is it?",
     "img": "img/en-scissors.png",
     "options": [
      {
       "text": "red",
       "color": "#ef5350"
      },
      {
       "text": "green",
       "color": "#66bb6a"
      },
      {
       "text": "blue",
       "color": "#42a5f5"
      },
      {
       "text": "yellow",
       "color": "#ffd54f"
      }
     ],
     "answer": 0,
     "tip": "Look at the picture again. What colour is it?"
    },
    {
     "type": "spell",
     "word": "pen",
     "img": "img/en-pen.png",
     "prompt": "Spell it.",
     "tip": "Which letter comes next? Tap Listen.",
     "stage": "Part 4 · Spell it",
     "stageIntro": "I need name labels for my things. Spell the words!"
    },
    {
     "type": "spell",
     "word": "book",
     "img": "img/en-book.png",
     "prompt": "Spell it.",
     "tip": "Which letter comes next? Tap Listen."
    },
    {
     "type": "spell",
     "word": "ruler",
     "img": "img/en-ruler.png",
     "prompt": "Spell it.",
     "tip": "Which letter comes next? Tap Listen."
    },
    {
     "type": "spell",
     "word": "pencil",
     "img": "img/en-pencil.png",
     "prompt": "Spell it.",
     "tip": "Which letter comes next? Tap Listen."
    },
    {
     "type": "spell",
     "word": "rubber",
     "img": "img/en-rubber.png",
     "prompt": "Spell it.",
     "tip": "Which letter comes next? Tap Listen."
    },
    {
     "type": "spell",
     "word": "scissors",
     "img": "img/en-scissors.png",
     "prompt": "Spell it.",
     "tip": "Which letter comes next? Tap Listen."
    },
    {
     "type": "order",
     "lang": "en",
     "prompt": "Make the sentence. Tap the words.",
     "img": "img/en-pencil.png",
     "items": [
      "pencil.",
      "This",
      "is",
      "my"
     ],
     "order": [
      1,
      2,
      3,
      0
     ],
     "tip": "Start with the big letter. The full stop comes last.",
     "stage": "Part 5 · Say it like Blip",
     "stageIntro": "Now we make sentences. Tap the words in the right order."
    },
    {
     "type": "order",
     "lang": "en",
     "prompt": "Make the sentence. Tap the words.",
     "img": "img/en-book.png",
     "items": [
      "is",
      "my",
      "This",
      "book."
     ],
     "order": [
      2,
      0,
      1,
      3
     ],
     "tip": "Start with the big letter. The full stop comes last."
    },
    {
     "type": "order",
     "lang": "en",
     "prompt": "Make the sentence. Tap the words.",
     "img": "img/en-ruler.png",
     "items": [
      "The",
      "ruler",
      "blue.",
      "is"
     ],
     "order": [
      0,
      1,
      3,
      2
     ],
     "tip": "Start with the big letter. The full stop comes last."
    },
    {
     "type": "order",
     "lang": "en",
     "prompt": "Make the sentence. Tap the words.",
     "img": "img/en-sharpener.png",
     "items": [
      "The",
      "is",
      "red.",
      "sharpener"
     ],
     "order": [
      0,
      3,
      1,
      2
     ],
     "tip": "Start with the big letter. The full stop comes last."
    },
    {
     "type": "order",
     "lang": "en",
     "prompt": "Make the sentence. Tap the words.",
     "img": "img/en-schoolbag.png",
     "items": [
      "schoolbag.",
      "my",
      "is",
      "This"
     ],
     "order": [
      3,
      2,
      1,
      0
     ],
     "tip": "Start with the big letter. The full stop comes last."
    },
    {
     "type": "listen",
     "word": "glue stick",
     "options": [
      {
       "img": "img/en-glue-stick.png"
      },
      {
       "img": "img/en-ruler.png"
      },
      {
       "img": "img/en-scissors.png"
      },
      {
       "img": "img/en-book.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully.",
     "stage": "Part 6 · Pack the bag!",
     "stageIntro": "Last part! Listen and pack my schoolbag – quick, quick!"
    },
    {
     "type": "listen",
     "word": "pencil case",
     "options": [
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-rubber.png"
      },
      {
       "img": "img/en-schoolbag.png"
      },
      {
       "img": "img/en-scissors.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "listen",
     "word": "sharpener",
     "options": [
      {
       "img": "img/en-sharpener.png"
      },
      {
       "img": "img/en-book.png"
      },
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-rubber.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "listen",
     "word": "pen",
     "options": [
      {
       "img": "img/en-pen.png"
      },
      {
       "img": "img/en-pencil.png"
      },
      {
       "img": "img/en-sharpener.png"
      },
      {
       "img": "img/en-ruler.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    },
    {
     "type": "listen",
     "word": "scissors",
     "options": [
      {
       "img": "img/en-scissors.png"
      },
      {
       "img": "img/en-pencil-case.png"
      },
      {
       "img": "img/en-glue-stick.png"
      },
      {
       "img": "img/en-sharpener.png"
      }
     ],
     "answer": 0,
     "tip": "Listen again and look carefully."
    }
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
    id: 'ma-laengen-raketenwerft', lang: 'de', title: 'Bolts Raketenwerft', bonus: 10, visual: 'rakete',
    intro: 'Piep! Ein Meteorit hat meine Rakete zerlegt! Hilf mir, sie Teil für Teil neu zu bauen. Jede richtige Aufgabe ist ein neues Bauteil.',
    outro: 'PIEP PIEP! Die Rakete fliegt! Du bist ein echter Längen-Profi. Danke, Crew-Mitglied!',
    steps: [
      // ---- Bauabschnitt 1: Werkstatt (Einheiten) ----
      { stage: 'Bauabschnitt 1 · Die Werkstatt', stageIntro: 'Zuerst lese ich den Bauplan. Aber da fehlen die Einheiten! Welche passt?',
        type: 'choose', fixed: true, prompt: 'Die Schraube ist 8 ___ lang.', options: [{ text: 'mm' }, { text: 'cm' }, { text: 'm' }, { text: 'km' }], answer: 0,
        tip: 'Eine Schraube ist kleiner als dein Finger. Kleiner als 1 cm – also …?' },
      { type: 'choose', fixed: true, prompt: 'Der Flügel ist 45 ___ breit.', options: [{ text: 'mm' }, { text: 'cm' }, { text: 'm' }, { text: 'km' }], answer: 1,
        tip: 'Etwa so breit wie dein Arm lang ist.' },
      { type: 'choose', fixed: true, prompt: 'Die ganze Rakete ist 3 ___ hoch.', options: [{ text: 'mm' }, { text: 'cm' }, { text: 'm' }, { text: 'km' }], answer: 2,
        tip: 'Höher als eine Tür! Eine Tür ist etwa 2 …' },
      { type: 'choose', fixed: true, prompt: 'Bis zum Startplatz sind es 2 ___.', options: [{ text: 'mm' }, { text: 'cm' }, { text: 'm' }, { text: 'km' }], answer: 3,
        tip: 'Dafür läufst du ungefähr eine halbe Stunde.' },
      { type: 'choose', fixed: true, prompt: 'Das Kabel ist 3 ___ dick.', options: [{ text: 'mm' }, { text: 'cm' }, { text: 'm' }, { text: 'km' }], answer: 0,
        tip: 'Dünn wie die Kante deines Lineals – ein paar …' },

      // ---- Bauabschnitt 2: Bauteile messen ----
      { stage: 'Bauabschnitt 2 · Bauteile messen', stageIntro: 'Jetzt messen wir die Bauteile ganz genau. Erst die ganzen cm, dann die mm dazu!',
        type: 'measure', mm: 34, answers: [3, 4], tip: 'Zähle erst die großen Striche (cm), dann die kleinen bis zum Ende (mm).' },
      { type: 'measure', mm: 58, answers: [5, 8], tip: 'Ganze cm ablesen, dann die kleinen Striche dazuzählen.' },
      { type: 'measure', mm: 71, answers: [7, 1], tip: 'Nur 1 kleiner Strich nach den ganzen cm!' },
      { type: 'measure', mm: 25, answers: [2, 5], tip: 'Der mittlere Strich ist ½ cm = 5 mm.' },
      { type: 'measure', mm: 96, answers: [9, 6], tip: 'Fast 10 cm – wie viele mm fehlen noch bis 10?' },
      { type: 'measure', mm: 103, answers: [10, 3], tip: 'Über 10 cm! Ganze cm zählen, dann die mm.' },

      // ---- Bauabschnitt 3: Umrechnen ----
      { stage: 'Bauabschnitt 3 · Die Maschine rechnet um', stageIntro: 'Meine Schneidemaschine versteht nur eine Einheit. Rechne für mich um!',
        type: 'input', task: '4 cm 6 mm = [] mm', answers: [46], tip: '1 cm = 10 mm. 4 cm sind 40 mm, dann die 6 mm dazu.' },
      { type: 'input', task: '83 mm = [] cm [] mm', answers: [8, 3], tip: 'Wie viele ganze Zehner stecken in 83? Das sind die cm.' },
      { type: 'input', task: '1 m = [] cm', answers: [100], tip: 'Ein Meterstab hat 100 kleine Zentimeter.' },
      { type: 'input', task: '2 m 40 cm = [] cm', answers: [240], tip: '2 m sind 200 cm. Dann 40 cm dazu.' },
      { type: 'input', task: '165 cm = [] m [] cm', answers: [1, 65], tip: '100 cm sind 1 m. Was bleibt übrig?' },
      { type: 'input', task: '300 cm = [] m', answers: [3], tip: 'Je 100 cm sind 1 m.' },

      // ---- Bauabschnitt 4: Bauplan mit Komma ----
      { stage: 'Bauabschnitt 4 · Der Bauplan mit Komma', stageIntro: 'Im Bauplan steht alles mit Komma! Vor dem Komma: Meter. Nach dem Komma: Zentimeter – immer 2 Stellen.',
        type: 'input', task: '2 m 15 cm = [] m', answers: [2.15], tip: 'Meter vor das Komma, Zentimeter dahinter: 2,15' },
      { type: 'input', task: '1 m 8 cm = [] m', answers: [1.08], tip: 'Achtung Falle! Nach dem Komma immer 2 Stellen: 8 cm → 08' },
      { type: 'input', task: '3,40 m = [] m [] cm', answers: [3, 40], tip: 'Vor dem Komma: Meter. Nach dem Komma: Zentimeter.' },
      { type: 'input', task: '0,75 m = [] cm', answers: [75], tip: '0 Meter und 75 Zentimeter.' },
      { type: 'input', task: '4,05 m = [] cm', answers: [405], tip: '4 m = 400 cm, dazu 05 cm = 5 cm.' },
      { type: 'input', task: '128 cm = [] m', answers: [1.28], tip: '128 cm = 1 m 28 cm. Jetzt mit Komma schreiben!' },
      { type: 'input', task: '2 m 50 cm = [] m', answers: [2.5], tip: 'Meter vor das Komma, 50 cm dahinter.' },
      { type: 'input', task: '1,60 m = [] cm', answers: [160], tip: '1 m = 100 cm, dazu 60 cm.' },

      // ---- Bauabschnitt 5: Teile sortieren ----
      { stage: 'Bauabschnitt 5 · Teile sortieren', stageIntro: 'Die Teile liegen durcheinander. Vergleiche genau – Tipp: alles in cm umrechnen!',
        type: 'compare', a: '1,50 m', b: '105 cm', answer: '>', tip: '1,50 m sind 150 cm. Was ist mehr: 150 cm oder 105 cm?' },
      { type: 'compare', a: '2,07 m', b: '2,70 m', answer: '<', tip: '2,07 m = 207 cm und 2,70 m = 270 cm.' },
      { type: 'compare', a: '3 m', b: '300 cm', answer: '=', tip: '1 m = 100 cm. Wie viel sind 3 m?' },
      { type: 'compare', a: '85 cm', b: '0,58 m', answer: '>', tip: '0,58 m sind 58 cm.' },
      { type: 'order', prompt: 'Sortiere die Stangen: von kurz nach lang!', items: ['1,20 m', '98 cm', '1,02 m', '2,10 m'], order: [1, 2, 0, 3],
        tip: 'Rechne alles in cm um: 120 cm, 98 cm, 102 cm, 210 cm.' },
      { type: 'order', prompt: 'Sortiere die Schrauben: von kurz nach lang!', items: ['45 mm', '4 cm', '5 cm 2 mm', '39 mm'], order: [3, 1, 0, 2],
        tip: 'Rechne alles in mm um: 45 mm, 40 mm, 52 mm, 39 mm.' },

      // ---- Bauabschnitt 6: Zusammenbauen (Sachaufgaben) ----
      { stage: 'Bauabschnitt 6 · Zusammenbauen', stageIntro: 'Jetzt wird zusammengebaut! Lies genau und rechne. Tipp: Rechne in cm!',
        type: 'input', prompt: 'Der Rumpf ist 1,60 m lang, die Spitze 45 cm. Wie hoch ist die Rakete zusammen?', task: '[] m', answers: [2.05],
        tip: '160 cm + 45 cm = 205 cm. Wie schreibt man das mit Komma?' },
      { type: 'input', prompt: 'Die Rakete soll 2,50 m hoch werden. Sie ist schon 1,85 m hoch. Wie viel fehlt noch?', task: '[] cm', answers: [65],
        tip: '250 cm − 185 cm = ?' },
      { type: 'input', prompt: 'Bolt braucht 4 Kabel. Jedes ist 30 cm lang. Wie viel Kabel ist das zusammen?', task: '[] m [] cm', answers: [1, 20],
        tip: '4 · 30 cm = 120 cm. Wie viele m und cm sind das?' },
      { type: 'input', prompt: 'Das Seil ist 3 m lang. Bolt schneidet 1,25 m ab. Wie lang ist der Rest?', task: '[] m', answers: [1.75],
        tip: '300 cm − 125 cm = 175 cm. Jetzt mit Komma!' },
      { type: 'input', prompt: 'Jeder Flügel ist 48 cm breit, der Rumpf dazwischen 24 cm. Wie breit ist alles zusammen?', task: '[] m', answers: [1.2],
        tip: '48 cm + 24 cm + 48 cm = ? Dann in m mit Komma.' },

      // ---- Bauabschnitt 7: Countdown ----
      { stage: 'Bauabschnitt 7 · Countdown', stageIntro: 'Letzter Check vor dem Start! Vier knifflige Aufgaben – dann hebt die Rakete ab!',
        type: 'input', task: '7,08 m = [] cm', answers: [708], tip: '7 m = 700 cm, dazu 08 cm.' },
      { type: 'choose', prompt: 'Welche Länge ist am größten?', options: [{ text: '3,09 m' }, { text: '309 mm' }, { text: '3 m 90 cm' }, { text: '390 mm' }], answer: 2,
        tip: 'Alles in cm: 309 cm, 30 cm 9 mm, 390 cm, 39 cm.' },
      { type: 'input', task: '1 km = [] m', answers: [1000], tip: 'Ein Kilometer hat tausend …' },
      { type: 'input', prompt: 'Bolt teilt eine 2,40 m lange Stange in 2 gleich lange Teile. Wie lang ist ein Teil?', task: '[] m', answers: [1.2],
        tip: '240 cm : 2 = 120 cm. Wie schreibt man das mit Komma?' }
    ]
  }
};
