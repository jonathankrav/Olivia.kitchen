import type { Book } from '@/lib/book-types'

export const bookDe: Book = {
  title: 'Rezeptbuch',
  subtitle: 'Olivia · Olivia’s Kitchen',
  cover: '',
  recipes: [
    {
      id: 'ragged-beef',
      title: 'Zerupftes Rindfleisch',
      subtitle: 'im Ninja-Schnellkochtopf oder im Backofen',
      ingredients: [
        { items: ['2,5 kg Rindfleisch', '1 Süßkartoffel', '1 Zwiebel', '10 Knoblauchzehen'] },
        { title: 'Marinade', items: ['Tomatenmark — 100 g', 'Teriyaki — 1 Glas', 'Oregano — 1 EL', 'Philadelphia — 2 EL', 'geräuchertes Paprikapulver — 1 EL', 'Silan (Dattelsirup) — 2 EL', 'Wasser — 2 Gläser', 'Lorbeerblätter — 3 Stück'] },
      ],
      steps: [
        'Das Fleisch muss vollständig von der Marinade bedeckt sein.',
        'Im Schnellkochtopf-Modus: 1 Stunde 15 Minuten.',
        'Im Backofen: 4 Stunden (± 200 Grad).',
        'Wenn das Fleisch gar ist, es noch heiß zusammen mit dem gesamten Gemüse aus der Marinade nehmen. Die Marinade nicht wegschütten.',
        'Die Lorbeerblätter wegwerfen.',
        'Das Fleisch mit dem Gemüse mit zwei Esslöffeln in Fasern zerdrücken.',
        'Etwas Sauce dazugeben, damit das Fleisch saftiger wird.',
        'Mit Handschuhen von Hand auf die gewünschte Faserdicke zerpflücken und dabei mit der Sauce durchtränken.',
      ],
    },
    {
      id: 'popkers',
      title: 'Hähnchen-Poppers',
      subtitle: 'frittierte Hähnchenstücke',
      ingredients: [
        { title: 'Trockenmischung', items: ['Mehl — 1 kg', 'Maisstärke — 3 Gläser', 'Salz — 2 EL', 'Zucker — 1/2 EL', 'Oregano — 2 EL', 'Paprika edelsüß — 2 EL (gern mehr für die Farbe)', 'Knoblauch — 2 EL', 'weißer Pfeffer — 1 EL'] },
        { title: 'Nassmischung', items: ['die Hälfte der Trockenmischung', 'Eier — 5 Stück', 'Zitronensaft — 1 EL', 'Wasser — 3 Gläser'] },
      ],
      steps: [
        'Paniert wird in drei Schichten: trocken, nass, trocken.',
        'Für die Nassmischung die Hälfte der Trockenmischung abnehmen und Eier, Zitronensaft und Wasser dazugeben.',
        'Die Konsistenz soll wie bei Tahini sein.',
      ],
    },
    {
      id: 'chocolate-salami',
      title: 'Schokoladenwurst',
      ingredients: [
        { items: ['Butterkekse (Mürbegebäck) — 350 g', 'Butter — 200 g', 'Zucker — 1 EL', 'Kakaopulver — 3 EL', 'Milch — 5 EL'] },
      ],
      steps: [
        '2/3 der Kekse im Mixer zerkleinern (den Rest separat fein zerbröseln).',
        'Kakao mit Zucker mischen, Milch dazugeben und gut verrühren.',
        'Kakao mit Milch bei kleiner Hitze zum Kochen bringen.',
        'Vom Herd nehmen und etwas abkühlen lassen.',
        'Die in Würfel geschnittene Butter hinzufügen.',
        'Nach und nach die zerkleinerten Kekse unterrühren.',
        'Die Kekse in Stücken dazugeben und die Masse in Folie wickeln.',
        'Im Kühlschrank vollständig auskühlen lassen.',
      ],
    },
    {
      id: 'kefir-pancakes',
      title: 'Kefir-Pfannkuchen',
      ingredients: [
        { items: ['Kefir — 250 ml', 'Ei — 1 Stück', 'Vanillezucker — 1 Päckchen', 'Natron — 1/3 TL', 'Mehl — 200 g'] },
      ],
      steps: [
        'Das Ei mit dem Zucker verquirlen.',
        'Den warmen Kefir dazugießen.',
        'Nach und nach das Mehl hinzufügen.',
        'Alles gut verrühren und zum Schluss das Natron dazugeben.',
      ],
    },
    {
      id: 'banana-pie',
      title: 'Bananenkuchen',
      ingredients: [
        { items: ['Bananen — 3 Stück', 'Eier — 3 Stück', 'Mehl — 1 Glas', 'Vanillezucker — 1 Päckchen', 'Wasser — 2 EL', 'Natron — 0,5 TL', 'Essig — 0,5 EL'] },
      ],
      steps: [
        'Bei zwei Eiern Eigelb und Eiweiß trennen, das dritte Ei im Ganzen zu den Eigelben geben.',
        'Das Eiweiß steif schlagen.',
        'Die Eigelbe mit dem Ei und dem Zucker verbinden und 2 Löffel Wasser dazugeben. Schaumig weiß schlagen.',
        'Das Mehl portionsweise hinzufügen.',
        'Die Bananen hinzufügen.',
        'Das Natron mit Essig ablöschen und in den Teig geben.',
        'Das Eiweiß portionsweise unterheben.',
        'Backpapier, 180°, 30 Minuten.',
      ],
    },
    {
      id: 'carrot-pie',
      title: 'Karottenkuchen',
      ingredients: [
        { title: 'Alles verquirlen', items: ['Zucker — 0,800 kg', 'Pflanzenöl — 750 g (nicht ml!)', 'Eier — 500 g'] },
        { title: 'Danach hinzufügen', items: ['geriebene Karotten — 1 kg', 'Mehl — 0,675 kg', 'Natron — 15 g', 'Backpulver — 15 g', 'Zimt — 15 g', 'Walnüsse — 200 g'] },
      ],
      steps: ['Bei 180 Grad 30 Minuten backen.'],
    },
    {
      id: 'souffle',
      title: 'Schokoladensoufflé',
      ingredients: [
        { items: ['Eier — 12 Stück', 'Zucker — 0,5 kg'] },
        { items: ['Butter — 400 g', 'Schokolade — 1 kg'] },
      ],
      steps: [
        'Eier mit Zucker im Mixer schaumig schlagen.',
        'Butter mit der Schokolade im Wasserbad schmelzen.',
        'Die Butter-Schokoladen-Mischung unter Rühren mit dem Schneebesen in die Eier-Zucker-Masse gießen.',
        '170 °C, 12 Minuten.',
      ],
    },
    {
      id: 'hungarian-goulash',
      title: 'Ungarisches Gulasch',
      ingredients: [
        { items: ['Rindfleisch (Nr. 4) — 2 kg', 'Zwiebeln — 1 kg', 'Butter — 120 g', 'Paprikapulver — 30 g', 'Karotten — 2 Stück', 'Sellerie — 300 g', 'Knoblauch — 5 Zehen', 'Lorbeerblatt', 'Paprikaschoten — 3 Stück'] },
      ],
      steps: [
        'Das Fleisch abdecken und mit einem Lorbeerblatt in Wasser legen.',
        'Schmoren: Karotten, Zwiebeln, Sellerie, Knoblauch, bis es duftet.',
        '4 Löffel Tomatenmark, etwas Zucker, Paprikapulver und nach und nach Brühe hinzufügen.',
      ],
    },
    {
      id: 'pate',
      title: 'Pastete',
      ingredients: [
        { items: ['Butter — 200 g', 'Zwiebeln — 4 Stück', 'Muskatnuss', 'Wein (süß, rot) — 1 Glas', 'Leber — 1 kg', 'Eier — 6 Stück', 'Sahne — 250 g', 'Salz', 'Silan (Dattelsirup) — nach Geschmack'] },
      ],
      steps: [
        'Die Eier kochen.',
        'Butter in die Pfanne geben, Zwiebeln anbraten, dann Muskatnuss, Leber, Wein, Sahne, Salz, Silan und die Eier hinzufügen.',
      ],
    },
    {
      id: 'khachapuri-adjarian',
      title: 'Adscharisches Chatschapuri',
      ingredients: [
        { items: ['Mehl — 400 g', 'Zucker — 1 TL', 'Salz — 0,5 TL', 'Hefe — 1 TL', 'Milch (warm) — 250 ml', 'Öl (pflanzlich) — 2 EL', 'Sulguni — 450 g', 'Eier — 2 Stück'] },
      ],
      steps: [
        'Mehl, Zucker, Salz, Hefe und Milch vermischen und zum Schluss das Öl dazugeben.',
        'In eine Schüssel legen, mit Folie abdecken und 1,5 Stunden an einen warmen Ort stellen.',
        'Den Käse reiben.',
        'Den Teig ausrollen, mit Käse bestreuen, die Ränder mit Ei bestreichen und bei 180° 15 Min. in den Tandoor.',
        'Ein Ei aufschlagen und im Tandoor fertig garen.',
      ],
    },
    {
      id: 'pizza-dough',
      title: 'Pizzateig',
      ingredients: [
        { items: ['warmes Wasser — 200 ml', 'Salz — 0,5 TL', 'Hefe — 1,5 TL', 'Mehl — 300 g', 'Öl — 2 EL', 'Zucker — 1,5 Löffel'] },
      ],
      steps: [
        'Die Hefe in das warme Wasser streuen und verrühren, mit Folie abdecken und 10 Min. an einen warmen Ort stellen.',
        'Dann Salz, Öl und Mehl hinzufügen.',
        'Den Teig kneten, in eine Schüssel legen, mit einem Tuch abdecken und 30–40 Min. an einem warmen Ort gehen lassen.',
      ],
      note: 'Teig für zwei Pizzen.',
    },
    {
      id: 'meat-in-bread',
      title: 'Fleisch im Brot',
      ingredients: [
        { items: ['Brot — 1 Stück', 'Öl', 'Knoblauch', 'Basilikum', 'Zwiebel', 'Fleisch — 0,5 kg', 'geriebener Käse'] },
      ],
      steps: [
        'Den oberen Teil des Brotes abschneiden und das Innere herausnehmen.',
        'Knoblauch, Basilikum und Gewürze anbraten und ins Brot geben.',
        'Das Fleisch anbraten und ins Brot geben.',
        'Die Zwiebel anbraten und auf das Fleisch ins Brot legen.',
        'Mit Käse bestreuen. Mit dem Brotdeckel verschließen und mit Öl beträufeln.',
        'In Folie wickeln, auf das Backblech stürzen und bei 200° 35 Minuten in den Ofen.',
      ],
    },
    {
      id: 'eggplant-salad',
      title: 'Salat mit Aubergine',
      ingredients: [
        { items: ['Aubergine — 2 Stück', 'Karotte — 1 Stück', 'Zwiebel — 1 Stück', 'Hähnchen- oder Putenfilet — 300 g', 'gekochte Eier — 5 Stück', 'Mayonnaise'] },
      ],
      steps: [
        'Die Aubergine in Streifen anbraten.',
        'Zwiebel und Karotte in Würfeln ebenfalls anbraten.',
        'Die Filetwürfel zu Zwiebel und Karotte geben.',
        'Die Aubergine auf einen (tiefen) Teller legen.',
        'Zwiebel, Karotte, Filet und Ei mit Mayonnaise mischen und auf die Aubergine geben.',
      ],
    },
    {
      id: 'salsa-verde',
      title: 'Grüne Salsa',
      subtitle: 'Salsa verde',
      ingredients: [
        { items: ['Petersilie — 300 g', 'Pinienkerne — 50 g', 'schwarzer Pfeffer — 2 g', 'Salz — 10 g', 'Zitronenabrieb — 3 g', 'Rapsöl — 400 ml', 'Olivenöl — 20 ml', 'Zitronensaft — 20 ml'] },
      ],
      steps: [],
    },
    {
      id: 'pesto-onion',
      title: 'Zwiebel-Pesto',
      ingredients: [
        { items: ['Zwiebel — 200', 'Basilikum — 200', 'Knoblauch — 56', 'Walnüsse — 240', 'Parmesan — 400', 'Zitronensaft — 48', 'Olivenöl — 240', 'Rapsöl — 640', 'Salz — 32'] },
      ],
      steps: [],
    },
    {
      id: 'shakshuka',
      title: 'Shakshuka',
      ingredients: [
        { items: ['Paprika — 4 l (voll)', 'zerstoßener Knoblauch — 1 großer Löffel', 'weiße Zwiebel — 2 l', 'Bund Koriander', 'weißer Pfeffer — 1 Löffel', 'Amba — 0,5 Löffel', 'Salz — 100 g', 'Zucker — 50 g', 'Tomatenpulpe — 2 Packungen', 'Kreuzkümmel — 3 Löffel', 'Paprikapulver — 1 Löffel'] },
      ],
      steps: [],
    },
    {
      id: 'shamenet',
      title: 'Schamenet (Sahnesauce)',
      ingredients: [
        { items: ['Butter — 1 kg', 'Wein — 1 Flasche', 'Milch — 20 l', 'Sahne — 20 l', 'Salz — 200', 'Muskat — 100', 'Maisstärke — 950 / Milch', 'mit dem großen Profi-Mixer (Rambo) mixen'] },
      ],
      steps: [],
    },
    {
      id: 'caesar',
      title: 'Caesar',
      ingredients: [
        { items: ['Mayonnaise — 1400', 'Kapern — 90', 'Anchovis — 100', 'Parmesan — 200', 'Zitronensaft — 75', 'Wasser — 150', 'schwarzer Pfeffer — 10 PO'] },
      ],
      steps: [],
    },
    {
      id: 'polenta',
      title: 'Polenta',
      listTitle: 'Rezept',
      ingredients: [
        { items: ['Maisgrieß — 5 kg', 'Butter — 400 g', 'Knoblauch — 2 Handvoll', 'Zucker — 2 Handvoll', 'Milch — 2,5 Packungen', 'Salz — 1 Handvoll', 'Induktionstemperatur — 1500', 'danach — großer Profi-Mixer (Rambo)', 'alles zusammen — großer Profi-Mixer (Rambo)', 'Parmesan — 500 g', 'danach in den Thermomix — 15 Min.'] },
      ],
      steps: [],
    },
    {
      id: 'vinaigrette',
      title: 'Vinaigrette-Sauce',
      ingredients: [
        { title: 'Ganze Portion', items: ['gewöhnlicher Senf — 0,5 kg', 'Dijon-Senf — 0,5 kg', 'Honig — 1,5 kg', 'Rapsöl — 1,8 kg', 'Olivenöl — 1 kg', 'Weinessig — 1,1 kg', 'Salz — 45 g'] },
        { title: 'Halbe Portion', items: ['gewöhnlicher Senf — 0,25 kg', 'Dijon-Senf — 0,25 kg', 'Honig — 0,75 kg', 'Rapsöl — 0,9 kg', 'Olivenöl — 0,5 kg', 'Weinessig — 0,55 kg', 'Salz — 23 g'] },
      ],
      steps: [],
    },
    {
      id: 'beef-jerky',
      title: 'Beef Jerky',
      meta: ['Trocknen: 3–4 Stunden bei 50 °C'],
      ingredients: [
        { title: 'Fleisch', items: ['Sinta (Hüftsteak)', 'Filet', 'Falsches Filet (Nr. 6)'] },
        { title: 'Marinade', items: ['Soja', 'Gewürz „Philadelphia“ mit Senfkörnern', 'Olivenöl', 'Salz', 'Pfeffer', 'Silan (Dattelsirup)'] },
      ],
      steps: ['Das Fleisch GEGEN die Faser schneiden! Dicke 1,5–2 mm.', 'Jedes Stück in der Marinade wenden.', '3–4 Stunden bei 50 °C trocknen.'],
    },
    {
      id: 'halva-azerbaijani',
      title: 'Aserbaidschanische Halva',
      ingredients: [
        { items: ['Mehl — 100 g', 'Butter — 100 g', 'Zucker — 120 g', 'Wasser — 80 ml'] },
      ],
      steps: [],
    },
  ],
}
