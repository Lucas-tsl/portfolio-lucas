import json,re
# id|nom|centimes|forme|couleur|couleur2|type   (relevé sur les sites le 23/12/2026)
D={}
D['senteurs']='''
662|Vanille Orientale|2000|parfum|#e0a838|#b57a2a|Eau de parfum
657|Vanille Chocolat|2000|parfum|#d9c98a|#5c4030|Eau de parfum
651|Vanille de la Réunion|2000|parfum|#e6a93c|#6b4028|Eau de parfum
674|Tendre Madeleine|2000|parfum|#e6c48a|#e07a35|Eau de parfum
57182|Poire Magnolia|2500|parfum|#dcd89a|#a9c23f|Eau de parfum
47828|Fraîcheur Pamplemousse|2000|parfum|#eec0b4|#ee6a70|Eau de parfum
738|Bois de Néroli|2000|parfum|#cfe3dc|#6fbfae|Eau de parfum
735|Mandarine Envoûtante|2000|parfum|#e8a07a|#ec5f2a|Eau de parfum
719|Douceur d'agrumes|3900|parfum|#f0c8b8|#f2a9a6|Eau de parfum
699|Prune Jasmin|2000|parfum|#cdbcd8|#8a2f4c|Eau de parfum
698|Thé Absolu|2000|parfum|#b8cfc4|#5fae4a|Eau de parfum
686|Figue Sauvage|2500|parfum|#d3c4dc|#5b2f5c|Eau de parfum
685|Musc Blanc|2500|parfum|#efd2bd|#d99c78|Eau de parfum
614|Rose Sublime|2500|parfum|#efc3c6|#e2505f|Eau de parfum
51342|Bois des Eaux|2000|parfum|#c4d6e4|#24549a|Eau de parfum
676|Black Oud|2000|parfum|#dccb86|#6a2028|Eau de parfum
632|Incense Oud|2500|parfum|#dca85c|#b5533a|Eau de parfum
629|Amber Oud|2000|parfum|#d8bb62|#d0782c|Eau de parfum
680|Rose Oud|2000|mini|#e6bfae|#c8586c|Eau de parfum
673|Café Tonka|1300|mini|#d9b070|#5a3a24|Eau de parfum
58218|Vanille Nuage|1800|brume|#a8543c|#f0c860|Brume parfumée
58217|Bouquet Lumière|1800|brume|#ee8a72|#f6d98a|Brume parfumée
58215|Mangue Tiaré|1800|brume|#ee6a34|#f7b23c|Brume parfumée
50628|Sable Chaud|1800|brume|#e9bf3a|#d98ac0|Brume parfumée
50627|Hibiscus Rubis|1800|brume|#c8324a|#f0a0b0|Brume parfumée
50625|Litchi Fleuri|1800|brume|#e39ac4|#9ad0d8|Brume parfumée
52599|Coffret Fraîcheur Pamplemousse|3900|coffret|#f6f1e6|#d9b45c|Coffret cadeau
52591|Coffret Bois des Eaux|3900|coffret|#1f4fae|#ffffff|Coffret cadeau
52579|Coffret Vanille de la Réunion|3900|coffret|#f3eee0|#c99a3c|Coffret cadeau
48778|Coffret Bois de Néroli|3900|coffret|#e8503a|#7fd0c8|Coffret cadeau
48775|Coffret Mandarine Envoûtante|3900|coffret|#ee6a3c|#5fb8c4|Coffret cadeau
746|Set Découverte|1000|pochon|#efe6d6|#e0483a|Échantillons en pochon
64055|Pochon cadeau en coton|250|pochon|#efe6d6|#2f56b0|Emballage cadeau
733|Gel douche|350|flaconbrun|#a5281c|#e8d060|Gel douche'''
D['physiomins']='''
420|Complexe Minceur|5900|etui|#cf8a63||Complément alimentaire
407|Ventre Plat|2400|pilulier|#e08a55||Complément alimentaire
311|Brûle Graisse|1800|pilulier|#dd8a5a||Complément alimentaire
314|Booster|1900|sirop|#dd8a5a||Complément alimentaire
315|Capteur de Graisses|1000|etui|#cf8a63||Complément alimentaire
310|Régulation|1750|etui|#cf8a63||Complément alimentaire
450|Poudre Minceur|3900|pot|#8d9a72||Complément alimentaire
237|Silhouette Légère|1900|siropG|#7db4dc||Draineur
236|Expert Cellulite|1800|sirop|#7db4dc||Draineur
235|Élimination|2000|etui|#6faad6||Draineur
316|Détox|1800|sirop|#7db4dc||Draineur
324|Drainage|1800|sirop|#7db4dc||Draineur
219|Thé Drainant|720|etui|#f1efe8|#c0392f|Infusion
218|Tisane Digestion|432|etui|#f1efe8|#5a9a4a|Infusion
452|Beauté|2400|pilulier|#efe6d2||Complément alimentaire
338|Jeunesse|4900|etui|#e6dfcf||Complément alimentaire
414|Ménopause Paisible|2900|pilulier|#cfa3b4||Complément alimentaire
345|Acti-Sommeil|2400|pilulier|#c98fa2||Complément alimentaire
346|Immunité|2400|pilulier|#c98fa2||Complément alimentaire
230|Sérénité|1900|etui|#c98fa2||Complément alimentaire
228|Énergie|1900|etuiV|#c98fa2||Complément alimentaire
302|Tonus Vitalité|2100|pilulier|#c98fa2||Complément alimentaire
405|Trousse Mon Duo Belles Nuits|3900|coffret|#f0dfe2|#c98fa2|Coffret
443|Cure Démarrage|6000|cure|#d98a5c|#7db4dc|Cure
333|Cure Silhouette Légère|5700|cure|#7db4dc|#5a94c4|Cure
330|Cure Stop Grignotage|3950|cure|#5f7f66|#cf8a63|Cure
328|Cure Brûleur de Graisses|5450|cure|#e08a55|#c96f3c|Cure
326|Cure Anti-Fatigue|4500|cure|#c98fa2|#a8607a|Cure
325|Cure Défenses|6800|cure|#d3a0b0|#8a5a8c|Cure
409|Routine Ventre Plat|4400|cure|#e08a55|#f0c8a8|Routine
396|Routine Tonique|6900|cure|#e6dfcf|#c9b98f|Routine
395|Routine Zones Rebelles|5700|cure|#e89a68|#c96f3c|Routine
394|Routine Booster|6000|cure|#dd8a5a|#8a4a2c|Routine
391|Routine Anti-Cellulite|3700|cure|#7db4dc|#dcecf6|Routine
390|Thermo Sculpt|2100|tube|#e59a68||Crème corps
389|Cryo Silhouette|2100|tube|#e3955f||Crème corps
388|Zones Rebelles|2100|lotion|#ea9c6c||Soin corps
387|Anti Cellulite|2100|tube|#79b6e0||Crème corps
386|Jambes Légères|2100|tube|#c58da2||Crème corps
385|Peau Tonifiée|2100|tube|#efe9dc||Crème corps
418|Huile Silhouette|2400|spray|#eaa24a||Huile corps
448|Coffret Mon Duo Drainant|2800|coffret|#58aede|#e8d9b8|Coffret
447|Brosse de Drainage Lymphatique|1500|brosse|#dcbc8c||Accessoire
419|Roller Massant|1500|roller|#d8a878||Accessoire
339|Gourde en verre|1500|gourde|#1c1c1e||Accessoire
214|Shaker gradué|600|shaker|#f6f6f4||Accessoire
451|Barre crunch chocolat au lait|1690|barre|#6b3a24||Barres protéinées
442|Barre granola aux noisettes|1690|barre|#b98a4c||Barres protéinées
434|Barre amande calisson chocolat|990|barre|#4a2a22|#f3ead8|Barres protéinées
433|Barre nougat et chocolat|1650|barre|#7a4a30|#e0c49a|Barres protéinées
428|Barre spéculoos et chocolat|990|barre|#5a3024|#c07a44|Barres protéinées
425|Barre chocolat praliné|1690|barre|#6a3c28|#c89a64|Barres protéinées
424|Barre café et chocolat|990|barre|#3e2318|#a87a50|Barres protéinées
417|Barre spiruline et cacahuètes|1014|barre|#3c2a22|#6a8f3c|Barres protéinées
207|Barre pistache|1690|barre|#5c3626|#8fae54|Barres protéinées
399|Barre citron meringué|1690|barre|#f0dc90|#f6efd8|Barres protéinées
204|Barre double chocolat caramel|1650|barre|#5a3020|#d08a3c|Barres protéinées
205|Barre chocolat noisette|1690|barre|#4e2c20|#a86c3c|Barres protéinées
206|Barre fraise|1690|barre|#f0b8b4|#e05a5c|Barres protéinées
152|Barre chocolat croustillante|1650|barre|#4a2a1e||Barres protéinées
153|Barre noix de coco croustillante|990|barre|#4a2c22|#f2ece0|Barres protéinées
156|Barre cranberry grenade|1650|barre|#efe2c8|#8a1f34|Barres protéinées
161|Barre double chocolat|990|barre|#4c2c1c||Barres protéinées
446|Biscuit vanille enrobé chocolat|1690|barre|#4a2820|#f4ead0|Biscuits
208|Boules protéinées chocolat au lait|1650|sachet|#7a4a30||Snack
203|Chips tortilla fromage|990|sachet|#e8a83c||Apéritif
202|Chips barbecue|990|sachet|#b8452c||Apéritif
201|Chips sel et vinaigre|990|sachet|#8fb4c8||Apéritif
162|Gaufrettes vanille|1590|barre|#e6cf9a||Gaufrettes
163|Gaufrettes chocolat|1590|barre|#5a3424||Gaufrettes
164|Gaufrettes mocha café|1590|barre|#a87c54||Gaufrettes
168|Gaufrettes chocolat noisette|1590|barre|#8a5a38||Gaufrettes
172|Madeleine allégée en sucres|790|sachet|#e8c070||Biscuits
184|Brownie allégé en sucres|790|sachet|#4a2a1e||Biscuits
426|Pain brun protéiné|1590|sachet|#7a5030||Petit-déjeuner
404|Crêpe nature protéinée|875|sachet|#e8c98a||Petit-déjeuner
402|Pâte à tartiner choco noisettes|990|bocal|#5a3020||Petit-déjeuner
173|Muesli chocolat caramel|1650|sachet|#a8683c||Petit-déjeuner
174|Muesli fruits rouges|1650|sachet|#b83a50||Petit-déjeuner
211|Milk-shake chocolat|1790|boiteG|#7a4c34||Substitut de repas
210|Milk-shake fraise|1790|boiteG|#ea9aa4||Substitut de repas
188|Boisson pêche mangue|1750|boiteG|#f0923c||Boisson protéinée
190|Chocolat chaud protéiné|1750|boiteG|#5e3826||Boisson protéinée
191|Cappuccino protéiné|1750|boiteG|#b89070||Boisson protéinée
199|Spaghettis bolognaise|1225|boiteG|#c0402c||Plat protéiné
134|Velouté poulet|1750|boiteG|#e8b860||Velouté protéiné
137|Velouté légumes|1750|boiteG|#7fa84c||Velouté protéiné
138|Velouté champignons|1750|boiteG|#a88c6c||Velouté protéiné
140|Soupe thaï|1750|boiteG|#d8a034||Velouté protéiné'''
D['pureden']='''
26295|Sérum Anti-Âge Jour|4900|serum|#e8b878|#c8302c|Sérum
12943|Sérum Hydratant 24H|4850|pompeS|#ffffff|#1f4f6c|Sérum
13090|Fluide Hydratant Intense|3950|pompeS|#ffffff|#1f4f6c|Fluide visage
13058|Crème Riche Hydratante|3950|tubeS|#ffffff|#1f4f6c|Crème visage
15379|Soin Fondant Anti-rides|5600|tubeS|#ffffff|#a8365c|Crème visage
13070|Masque Éclat Anti-rides|3600|tubeS|#ffffff|#a8365c|Masque
13074|Soin Jeunesse Yeux et Lèvres|4350|tubeF|#ffffff|#a8365c|Contour des yeux
15372|Soin Hydratant Regard|2500|tubeF|#ffffff|#1f4f6c|Contour des yeux
13054|Masque Hydratant Relaxant|2590|tubeS|#ffffff|#1f4f6c|Masque
13066|Soin Matifiant Purifiant|3300|tubeS|#ffffff|#4f9a84|Crème visage
15365|Masque Exfoliant Purifiant|2750|tubeS|#ffffff|#4f9a84|Masque
13116|Gommage Visage Essentiel|2200|tubeS|#ffffff|#e6b8b4|Gommage
15666|Démaquillant Doux Bi-Phase|2050|lotion|#d8f0f4|#3fc0d4|Démaquillant
13109|Lait Nettoyant Essentiel|2100|tube|#ffffff|#e6b8b4|Nettoyant
13105|Gel Nettoyant Essentiel|2050|tubeH|#ffffff|#e6b8b4|Nettoyant
15393|Lotion Essentielle|2000|lotion|#f4f4f4|#e6b8b4|Lotion
2291|Eau Micellaire Essentielle|2450|lotion|#f0dcd4|#e6b8b4|Démaquillant
15326|Fluide Corps Fabuleux 24H|2950|pompe|#ffffff|#dcb8a4|Soin corps
13100|Crème Mains Fabuleuse|1360|tubeS|#ffffff|#e4cdb0|Soin corps
15385|Gommage Corps Fabuleux|2700|tube|#ffffff|#e4cdb0|Soin corps
13096|Huile Sèche Corps et Cheveux|3750|lotion|#efe4c0|#e4cdb0|Soin corps
14850|L'Eau Énergisante|4250|eau|#f0c4b0|#d8786a|Eau de soin
15238|Huile Solaire SPF 30|2450|spray|#f39a1e|#f7c04a|Solaire
2244|Crème Solaire SPF 50|2450|tube|#f39a1e|#f7c04a|Solaire
15229|Crème Solaire SPF 30|2450|tube|#f5a02a|#f7c04a|Solaire
15198|Roll-on Aroma Concentration|1500|rollon|#5a2a54||Aromathérapie
15195|Roll-on Aroma Bonne Humeur|1500|rollon|#d8702c||Aromathérapie
15192|Roll-on Aroma Sérénité|1500|rollon|#1f6a5c||Aromathérapie
15182|Roll-on Aroma Beaux Rêves|1500|rollon|#1f4a94||Aromathérapie
13962|Brume Parfumée Aroma|3000|pompeS|#5a4a40|#d8c8b8|Aromathérapie
16294|Coffret Ma routine Aroma-Hydratante|4990|coffret|#4f94cc|#1f4f8c|Coffret'''
D['jozz']='''
13440|Coffret Party Essentials|2095|trousse|#6a1a34|velours|Coffret
13014|Calendrier de l'après|1995|coffret|#d8303a|#f0c878|Coffret de Noël
13020|Mini Cracker Triangle|695|pyramide|#d8cf8c|#d8303a|Coffret de Noël
13027|Cracker 3 Wishes Trio Teint|1195|cracker|#f0988c|#f0c878|Coffret de Noël
13036|Swirl Balm Trio|1495|cracker|#dc3a3c|#f0c878|Coffret de Noël
13048|Coffret Iconiques Maquillage|1595|cracker|#d82c34|#f0c878|Coffret de Noël
13053|Surprise Beauté|1595|pyramide|#d9c78a|#d8303a|Coffret de Noël
13068|Coffret Essentiels Yeux|1395|coffret|#c9303a|#2a1a1c|Coffret de Noël
13042|Kiss Fever Trio Lip Balm Gloss|995|coffret|#d8343c|#f4a8a0|Coffret de Noël
10582|Calendrier de l'Avent Premium|2840|coffretG|#5c1830|#d8b060|Coffret de Noël
10655|Timeless Neutrals Set|2995|coffret|#f0dcc8|#8a4a5c|Coffret
10610|Kit Démaquillage Self-Care|1195|coffret|#6a1a34|#f0e8d8|Coffret
10592|Party Perfect Essentiels|1695|coffret|#6a1a34|#e0b8c8|Coffret
10572|Coffret Eyessentials|1795|coffret|#7a4258|#d8b060|Coffret
10558|The Lip Affair|1995|coffret|#8a1840|#f08aa8|Coffret lèvres
10551|A Gift For You|750|coffret|#efe0b8|#8a1f34|Coffret
10529|Cracker Beauté Secret Santa|895|cracker|#5c1c30|#d8b060|Coffret de Noël
10465|Trio Blush Multi-Usage|1895|coffret|#6a1a34|#f0a0b0|Coffret
9735|Kiss and Glow Flirt Alert|2495|coffret|#f6d9a0|#ee8aa8|Coffret
8496|Glow Essentials Set|2495|coffret|#f4b8c0|#f0c850|Coffret
8490|The Mirror Kiss Set|2595|coffret|#f088b0|#f0c850|Coffret lèvres
8494|Vernis Dolce Estiva|1395|coffret|#e85a94|#3a78c8|Coffret vernis
3236|Collection Vernis Time To Shine|2995|coffretG|#1c1c1e|#d8b060|Coffret vernis
13078|Trousse de toilette Time To Shine|1795|trousseG|#c99a7c|paillettes|Trousse
13073|Trousse maquillage Time To Shine|1595|trousse|#c99a7c|paillettes|Trousse
11928|Trousse Bi-Matière Léopard Wild|2095|trousseG|#a8683c|leopard|Trousse
11927|Vanity Léopard Fauve|1995|vanity|#a8683c|leopard|Vanity
11925|Trousse Léopard Savana|1495|trousse|#a8683c|leopard|Trousse
10607|Trousse de Toilette Velours|1895|trousseG|#6a1428|velours|Trousse
8545|Trousse à Maquillage Estiva|1895|trousse|#f2e2d0|fleurs|Trousse
364|Sac Cabas Tressé|2695|cabas|#e2cfa4|#a85c2c|Sac
11929|Porte-Clés Rouge à Lèvres Nomad|995|portecles|#a8683c|leopard|Accessoire
10596|Set Manucure|1395|coffret|#a81c30|#e8d8c8|Accessoire
11930|Kit pinceaux de voyage Léopard|1495|trousseP|#a8683c|leopard|Pinceaux
8556|Set de Pinceaux Travel Size|1495|trousseP|#f088b0|fleurs|Pinceaux
1876|Gomme Dépilatoire Jozzie|2595|galet|#d9b07c||Accessoire
3013|Bronzer Flawless Bronze|1995|poudrier|#b87c50|#f0d8d0|Bronzer
8499|Bronzer Sun Sculpt Duo|1695|poudrier|#b8805c|#dfb09c|Bronzer
8502|Highlighter Radiant Sun|1695|poudrier|#ecc8a8|#e0b49c|Enlumineur
11966|Poudre de soleil Earthly Glow|1795|poudrier|#e0a880|#cfae5c|Poudre
2606|Roseblush Palette|1995|palette|#f3c6c0|#e8786c,#e89080,#e06a6c;3|Palette blush
2188|Radiance Highlighters Palette|1795|palette|#c08a70|#f0dcc4,#e8c0a0,#d89a80,#e8b898;4|Palette
10472|Blush the Night Away Palette|1895|palette|#5c1428|#d84a54,#e8686c,#c83a4c,#f08a84,#d85a6c,#b83048;3|Palette blush
10496|The Midnight Glow Palette|1995|palette|#5c1428|#f0dcc8,#e8c8b0,#f4e4d8,#e0b8a0,#ecd0bc,#f0d8cc;3|Palette
7957|Sunset Sienna Palette|2695|palette|#c8ac7c|#7a2c28,#d8703c,#e8b04c,#4a6c94,#8a3a54,#e89a5c,#c84a3c,#e8d098,#6a4a8c,#b86a3c;5|Palette yeux
4829|Eclipseye Palette|1895|palette|#b0685c|#5a3428,#d8a890,#8a5444,#e8c8b0;2|Palette yeux
3191|Timeless Neutrals Palette|2695|palette|#c8ac7c|#8a5a4c,#c89078,#e8c8b0,#5a342c,#b87864,#d8a890,#7a4438,#e8d8c8,#a06450,#4a2c28;5|Palette yeux
3186|Mini Timeless Neutrals|1695|palette|#c8a88c|#7a4a40,#c88a78,#e8c8b8,#a86a5c,#d8a898,#5a342c;3|Palette yeux
3000|Love Letter Palette|2695|palette|#d8b8b0|#8a4a5c,#d890a0,#e8c0c4,#5a3040,#b86a7c,#e0a8b0,#7a3a4c,#f0d8d8,#c07a8c,#4a2834;5|Palette yeux
2974|Nude Look Palette|1895|palette|#e0b89c|#8a5c48,#d8a88c,#f0d8c4,#4a3028,#c08a6c,#e8c4a8,#e898a0,#a87058,#6a4438;3|Palette yeux
2968|Must-Have Palette|1895|palette|#1c1a1a|#d8a884,#c08058,#8a5038,#e8c8a8,#b87048,#6a3c2c,#e0b090,#a8643c,#4a2c24;3|Palette yeux
2642|Blooming Crush Palette|1895|palette|#cfb060|#f0c8c0,#d89a90,#a86458,#e8d8c8,#c88478,#7a443c;3|Palette yeux
3208|Snow Queen Palette|1795|palette|#f0ece4|#f0e0d0,#d8b090,#a87c60,#c8d0d8,#e8c8b8,#8a6450,#5a4440,#d8c0a8,#b89078;5|Palette yeux
10507|All-in-One Glam Palette|2695|palette|#d8b05c|#c84a5c,#e8906c,#4a7a5c,#e8d098,#7a4438,#d8a890,#5a6a94,#b86a7c;4|Palette
10820|Glittery Palette|1495|palette|#ee6a4c|#e8a050,#d85a4c,#f0d0a0,#a84a3c,#e88a6c,#c83a4c;3|Palette yeux
8538|Palette Dolce Estiva|1895|palette|#f088b0|#e86a5c,#f0a080,#d8485c,#f0d0a8,#b85a48,#8a3a34;3|Palette yeux
11797|Eclipseye Fard liquide|1495|gloss|#c8a08c||Fard liquide
10563|Pearly Kiss Rouge Pailleté|1695|gloss|#d8806c||Rouge pailleté
7515|Velvet Glam Extend Mascara|1695|mascara|#1c1c1c|#b8c04c|Mascara
4022|Mascara Color Velvet|1695|mascara|#18181c|#2c50d0|Mascara
2977|Mascara Curl and Sculpt|1695|mascara|#141414|#5a5a5a|Mascara
2657|Lash To The Stars Mascara|1695|mascara|#141414|#a88a8c|Mascara
10528|Mascara Glitter Goddess|1295|mascara|#d8d8dc|#c8a050|Mascara
11729|Fix and Define Gel Sourcils|1395|mascara|#cfae5c|#8a6a48|Sourcils
11742|Sculpt and Define Crayon Sourcils|1195|crayon|#8a6448|#f0d3c4|Sourcils
4076|Velvet Eyeliner|1495|crayon|#4a2c1c|#5a3424|Eyeliner
4036|Crayon Yeux|895|crayon|#6a4a40|#1c1c20|Crayon yeux
10520|Everlasting Liner Bronze|995|crayon|#c8895c|#d8a070|Eyeliner
10512|Everlasting Liner Burgundy|995|crayon|#8a3044|#b86a78|Eyeliner'''
# rangement : étagères (4 meubles x 9 emplacements, du bas vers le haut), puis présentoirs. « * » = produits déjà modélisés (index)
R={}
R['senteurs']={'etageres':[
 ['Vanille & gourmands',['*0','662 657','*2','651 674','*1','*0 662','*0','*1 651','*2 657']],
 ['Fleurs & fruits',['614 685','738 699','57182 686','47828 735','719 698','685 614','738 57182','47828 699','735 686']],
 ['Bois & oud',['51342 676','632 629','680 673','676 629','51342','632 676','629 632','51342 676','698 686']],
 ['Brumes parfumées',['58218 58217 58215','50628 50627 50625','733','58215 50628','50627 58218','50625 58217','58218 50625','58217 50627','58215 50628']]],
 'ilot':['Coffrets cadeaux','52599 52579','52591 48778','48775','48778 52599'],'tour':['Petits formats','680 673','746','673 680','64055','733','680','673','746','680','64055','673','733'],
 'niches':['Best-sellers','*0','651','*1','685','738','*2','746','52591','64055'],'table':['Nouveautés','57182 58218 58215 47828 58217 51342','50627 50625 50628']}
R['physiomins']={'etageres':[
 ['Minceur',['420 315','450 407','237 316','311 314','310 235','236 324','407 311','*2 237','315 420']],
 ['Bien-être & beauté',['345 230','338','346 302','*1 414','452 228','230 345','452 *1','414 346','302 228']],
 ['Nutrition : snacks',['162 163','164 168','446 172','203 202 201','208 184','442 433','451 425','207 399','204 205']],
 ['Nutrition : repas',['134 137','138 140','199 188','190 191','211 210','173 174','426 404','402 172','211 188']]],
 'ilot':['Cures & routines','443 333','330 328 395','326 325 394','409 396 391'],'tour':['Crèmes corps','390 389','387','386 385','388','418','390 386','387 389','385','388','418','386','387'],
 'niches':['Accessoires','419','447','214','339','448','405','*0','219 218','339'],'caisses':['Barres protéinées','428','434','424','417','152','153','156','161','206']}
R['pureden']={'etageres':[
 ['Soins du visage',['13058 13066','15379 13070','13054 15365','26295 12943','*0 26295','13090 12943','*0','26295','15372 13074']],
 ['Nettoyer',['13109 13105','15393 2291','15666 13116','2291 15393','15666','13116 13105','13109','2291 15666','15393']],
 ['Corps & solaire',['15385 15326','13096 13100','2244 15229','15238 2244','*1 15326','13096','15229 15238','14850','13100 *1']],
 ['Aromathérapie',['15198 15195 15192 15182','13962','14850','15182 15192','13962 14850','15195 15198','15198 15195 15192 15182','13962','*2']]],
 'ilot':['Coffrets & routines','16294','26295 *0','13090 12943','16294'],'tour':['Roll-on & petits soins','15198 15195','15192 15182','*2','15372 13074','15182 15198','15195 15192','13074','*2','15198','15192','15372','15195'],
 'niches':['Rituel hydratant','12943','13058','13090','15372','13054','14850','13962','15326','13100'],'table':['Nouveautés','26295 15666 14850 2244 15238 13962','15198 15195 15192']}
R['jozz']={'etageres':[
 ['Coffrets de Noël',['13014 13042','13048 13027','10582','13068 10572','*1 13036','*2','10655 13020 13053','10592 10610','10551 10529']],
 ['Les lèvres',['10563','','10558','','','','','','']],
 ['Le teint',['','','','','g:perfectly-set g:glow-plus','','','','']],
 ['Les yeux',['7515 4022 2977','2657 10528 11729','11742 4036 4076','','','','','10520 10512 11797','']]],
 'ilot':['Palettes','7957 3191','3186 2974 2968 4829','3000 2642 3208','10507 8538 10820'],'tour':['Teint à emporter','8499','3013','8502','2606','11966','8502','3013','2188','8499','10472','11966','10496'],
 'niches':['Trousses & sacs','13078','11928','11927','13073 11930','10607','8545 8556','364','11925','13440'],'table':['Idées cadeaux','9735 8496 8490 10465 8494 3236','11929 1876 10596']}
OK=re.compile(r"^[\w '’&.,·+\-()%]{1,64}$",re.U)
url={'senteurs':'https://lessenteursgourmandes.fr/?p=%s','jozz':'https://jozzbeauty.com/?p=%s','pureden':'https://pureden.fr/?p=%s','physiomins':'https://www.physiomins.com/index.php?controller=product&id_product=%s'}
out={}
# déjà modélisés dans le jeu ou dans le miroir, ou à ignorer : le script ne les range pas en « Nouveautés »
DEJA={'senteurs':['660','622','690','742','62747'],'physiomins':['437','435','416'],'pureden':['13086','14433','13112','14873','13558','13555'],
'jozz':['13084','13032','13061','10567','11246','11277','11261','11269','11295','11243','11240','11237','11285','8514','8430','3971','3880','3916','3983','11769','4003','8473','9732']}
for b,t in D.items():
    P=[]
    for l in t.strip().split('\n'):
        i,n,pr,f,c,c2,ty=l.split('|'); assert OK.match(n),n
        P.append({'id':i,'nom':n,'prix':int(pr),'forme':f,'c':c,**({'c2':c2} if c2 else {}),'type':ty,'url':url[b]%i})
    ids={p['id'] for p in P}; vus=set()
    def chk(s):
        for x in s.split():
            assert x[0]=='*' or x[:2]=='g:' or x in ids,(b,x); vus.add(x)
    for _,L in R[b]['etageres']:
        assert len(L)==9,(b,_,len(L)); [chk(s) for s in L]
    for k in R[b]:
        if k!='etageres': [chk(s) for s in R[b][k][1:]]
    print(b,len(P),'non rangés',ids-vus)
    out[b]={'produits':P,'rayons':R[b],'deja':DEJA[b]}
json.dump(out,open('public/ville/catalogue/gamme.json','w'),ensure_ascii=False,indent=0,separators=(',',':'))
