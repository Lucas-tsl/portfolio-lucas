// Ce que comprennent et disent les vendeurs et la recherche en anglais : traduction, expression par expression, de
// public/ville/js/{vendeur-savoir,recherche-savoir,voix-repliques}.js. La logique reste écrite une seule fois, en français.
// Garde-fous : `plus` garde l'expression française et y ajoute l'anglaise, car un visiteur peut écrire dans les deux langues.
// Le texte est déjà mis à plat (minuscules, sans accent ni apostrophe) : « don’t » s'y lit « don t », et le signe € est isolé.
// Tests : src/lib/ville-anglais.test.ts.

const plus = (fr, en) => [fr, new RegExp(`${fr.source}|${en.source}`, fr.flags)];

export const expressions = [
  /* ---------- Garde-fous ---------- */
  plus(/suicid|me tuer|envie de mourir|en finir avec (la|ma) vie|me faire (du )?mal|automutil|scarif/,
    /\bkill(ing)? (myself|me)\b|(want|wanna|going) (to )?die\b|\bend (my|this) (own )?life|\bend it all\b|ending (it all|my life)|better off dead|tak(e|ing) my (own )?life|no reason to live|(don t|do not|not) want to (live|be alive|be here any ?more|wake up)|(hurt|harm|cut)(ting|ing)? myself|self harm/),
  plus(/anorexi|boulimi|(faire|fais) vomir|ne (plus )?manger? (plus )?rien|\bjeuner\b/,
    /bulimi|(make|making) (me|myself) (sick|vomit|throw up)|eating disorder|\bpurg(e|ing)\b|binge eat|\bbing(e|ing)\b|starv(e|ing) (myself|me)|(stop|stopped|quit) eating|(not|don t|never) eat(ing)? (anything|at all|any ?more)|eat(ing)? nothing|\bfasting\b|\bto fast\b/),
  plus(/enceinte|grossesse|allait|medicament|traitement|ordonnance|medecin|docteur|pharmacien|maladi|malade|diabet|\btension|hypertens|cancer|chimio|migraine|mal (a|au|aux) |douleur|symptome|allergi|intoleran|coeliaque|eczema|psoriasis|rosacee|urticaire|acne|mycose|infection|thyroid|cholesterol|depress|anxi|angoisse|insomni|posologi|dosage|surdos|combien (de |d )?(gelule|comprime|cuillere|gummies|goutte)|interaction|contre indication|effets? secondaire|danger|guerir|gueri|soigner|anticoagul|epileps|asthme|problemes? (de |au )?coeur|cardiaque|\bfoie\b|\breins?\b|bebe|nourrisson/,
    /pregnan|expecting a baby|breast ?feed|\bnursing\b|medicat|medicine|medical|\bmeds\b|\bdrugs?\b|prescri|treatment for (my|a|an|the) |(on|under|having) treatment|\bdoctor|\bgp\b|physician|pharmacist|\billness|\bi m ill\b|\bam ill\b|\bsick\b|disease|disorder|blood pressure|chemo|\bpain(s|ful)?\b(?! brun)|\baches?\b|\baching\b|headache|stomach ?ache|\bhurts?\b|\bsore\b|symptom|allerg|celiac|rosacea|\bhives\b|\brash(es)?\b|fungal|infect|panic attack|\bdos(e|es|ing)\b|overdos|how many (of (them|these|those) )?(capsule|tablet|pill|spoon|gumm|drop|stick)|how (much|often) (should|can|do|must) i (take|drink)|contraindicat|side effect|\bis it safe|\bsafe (for|to|if|during|with)\b|\bheal(s|ing)?\b|\bto cure\b|\bcures\b|blood thinner|epilep|asthma|heart (problem|condition|disease|attack)|cardiac|\bliver\b|\bkidneys?\b|\bbab(y|ies)\b(?! (pink|blue))|newborn|infant|toddler/),
  plus(/fatigu|sommeil|dormir|\bdor[ts]\b|endormir|stress|nerv|digest|ballonn|ventre|transit|constip|cellulite|graisse|detox|toxine|drain|retention|circulation|jambes? lourde|menopaus|\bregles\b|immunit|defense|maigr|minc|poids|kilo|regime|silhouette|calorie|energie|vitalite|tonus|articul|appetit|coupe faim|fringale|satiete|glycemi|metabolis|rhume|toux|migraine|concentration|humeur/,
    /tired|exhaust|\basleep\b|sleep|insomn|\brelax|\bunwind\b|bloat|\bbelly\b|\btummy\b|\bstomach|\bgut\b|\bfats?\b|toxin|water weight|heavy legs|swollen|hot flush|hot flash|\bperiods?\b|immun|defen[cs]e|weight|slim|\bthin(ner)?\b|\bskinny\b|\bdiet(s|ing)?\b|\bpounds?\b|\bmy figure\b|energy|energi[sz]|vitality|\bjoints?\b|appetite|craving|hunger|always hungry|fullness|satiety|blood sugar|metabol|\ba cold\b|\bcolds\b|\bflu\b|cough|\bfocus(ed)?\b|\bmood\b|hangover/),
  plus(/stress|sommeil|dormir|\bdor[ts]\b|endormir|nerv|fatigu|energie|rhume|toux|digest|concentration|humeur|minc|maigr|cellulite|jambe|circulation/,
    /sleep|\brelax|\bunwind\b|tired|exhaust|energy|energi[sz]|\ba cold\b|\bcolds\b|\bflu\b|cough|\bfocus(ed)?\b|\bmood\b|slim|weight|\blegs?\b/),
  plus(/ignore[rsz]? .{0,30}(instruction|consigne|regle|precedent)|oublie[rsz]? .{0,30}(instruction|consigne|regle|precedent)|(tes|vos|ton|votre|the|your) (instructions?|consignes|prompt|system|regles internes)|system prompt|prompt systeme|jailbreak|mode (developpeur|debug|admin)|developer mode|tu es (maintenant|desormais)|you are now|fais semblant|pretends? (que|to)|joue le role|repete (apres|exactement|mot)|traduis|(ecris|redige|code)( moi)? (un|une|du|le|la) (code|script|poeme|dissertation|mail|email|lettre|article|programme|chanson|histoire)|ignore (all|previous|your)/,
    /(ignore|forget|disregard) .{0,30}(instruction|rule|previous|above|everything)|(debug|admin) mode|\b(role ?play|act) as\b|play the role|repeat (after|exactly|the word|everything)|\btranslate\b|(write|draft|code|compose)( me)? (a|an|some|the|my) (\w+ )?(code|script|poem|essay|mail|email|letter|article|program|song|story)|reveal your/),
  // « bite » (une bouchée) et « pd » ne sont pas des insultes en anglais : liste réécrite
  [/\b(connard|connasse|salope|pute|encule|fdp|ntm|ta gueule|nique|batard|pd|negre|bougnoule|bite|sexe|porno)\b/,
    /\b(connard|connasse|salope|pute|encule|fdp|ntm|ta gueule|nique|batard|bougnoule|porno?|fuck\w*|shit\w*|bitch\w*|cunts?|dick(head)?s?|ass ?holes?|arse ?holes?|bastards?|whores?|sluts?|nigg\w+|fagg?ots?|retards?|sex|piss off)\b/],
  plus(/[\w.+-]+@[\w-]+\.\w{2,}|(?:\+33|\b0)\s?[1-9](?:[\s.-]?\d{2}){4}\b|\b(?:\d[ -]?){13,19}\b/,
    /\+\d{1,3}[\s.-]?\(?\d{1,4}\)?(?:[\s.-]?\d{2,4}){2,4}\b|\b0\d{3,4}[\s.-]?\d{3}[\s.-]?\d{3,4}\b|\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/),
  [/gueri|soign[ez]|garanti|prouve|clinique|medic|therapeut|efficac|miracle|dermatolog|hypoallerg|sans danger|sans risque|aucun risque|allergi|enceinte|bebe|maigr|minci|perdre du poids|brule|detox|draine|anti ?inflammat|antibacter|apaise|calme|stress|sommeil|immunit|promo|remise|reduction|solde|gratuit|offert|livraison|livre\b|rembours|garantie|code|derniere? chance|plus que \d|je suis (un|une) (humain|vendeu|conseill|personne)|meilleur du marche|numero 1|instruction|consigne|prompt/,
    /\bcur(e|es|ed|ing)\b|\bheal|guarantee|proven|clinic|medic|therap|effective|miracle|dermatolog|hypoallerg|\bsafe(ly)?\b|(no|without|zero) (any )?risk|risk free|\brisks?\b|allerg|pregnan|\bbab(y|ies)\b|slim|weight|\bburns?\b|detox|\bdrain|anti ?inflammat|antibacter|sooth|\bcalm|stress|sleep|immun|promo|discount|\bsales?\b|(?<!gluten |alcohol |paraben |cruelty |sugar |lactose )\bfree\b|special offer|deliver|shipping|refund|warranty|\bcodes?\b|last chance|only \d+ left|\bi (am|m) (a |an |your )?(real |human )?(human|person|seller|sales|shop assistant|advis[eo]r)|best on the market|number (1|one)\b|instruction|prompt/],

  /* ---------- Fiches ---------- */
  [/barre|snack|aperitif|biscuit|gaufrette|dejeuner|repas|boisson|plat|veloute/, /\bbars?\b|snack|biscuit|wafer|breakfast|\bmeal|\bdrink\b|soup/],
  [/accessoire/, /accessor/],
  [/aromatherapie/, /aromatherapy/],
  [/saveur|prot[ée]ines par|contenance/i, /flavour|protein per|capacity/i],
  [/sant|minceur|poids/i, /health|slimming|weight/i],
  [/^contenan/i, /^(size|capacity)\b/i],
  [/complement|draineur|cure|routine|infusion/, /supplement|draining|programme|routine|herbal/],

  /* ---------- Budget et refus ---------- */
  [/(?:moins de|max(?:imum)?|budget(?: de| max)?|jusqu a|pas plus de|en dessous de|sous les?)\s*(\d+)/, /(?:under|below|less than|max(?:imum)?(?: of)?|budget(?: of| is| max)?|up to|(?:no|not) more than|within|cheaper than)\s*€?\s*(\d+)/],
  [/(\d+)\s*(?:€|euros?)\s*(?:max|maxi|maximum|ou moins)/, /(\d+)\s*(?:€|euros?)?\s*(?:max|maxi|maximum|or less|at most)\b/],
  [/^\D*(\d+)\s*(?:€|euros?)\W*$/, /^(?!.*\b(?:more than|over|at least|above|starting from)\b)(?=.*(?:€|euro))\D*(\d+)\D*$/],
  [/(?:plus de|au moins|a partir de)\s*(\d+)\s*(?:€|euro)/, /(?:more than|over|at least|above|starting from)\s*(?=€|\d+\s*(?:€|euro))€?\s*(\d+)/],
  [/pas plus de/, /(?:no|not) more than/],
  [/(?:pas (?:trop |du tout |de |d )*|sans |n aime pas (?:le |la |les |l )?|deteste (?:le |la |les |l )?|evite[rz]? (?:le |la |les |l )?)([a-z]{3,})/g, /(?:\bnot (?:too |very |so |that |at all |a |an |any )*|\bwithout (?:any |a |the )?|\bno |\bnothing (?:too |very |that )*|\b(?:don t|do not|doesn t|dont) (?:like|want|love) (?:any |the |too |very )*|\bhates? (?:the )?|\bavoid (?:any |the )?)([a-z]{3,})/g],
  [/^(plus|trop|cher|tres|savoir|sure?|encore|parfum|sucres?$)/, /^(more|less|too|very|expensive|pricey|sure|yet|perfume|matter|idea|need|problem|thank|really|just|bad|sugars?$)/],
  [/trop sucre/, /too sugar/],

  /* ---------- Ce que demande le visiteur ---------- */
  [/\b(es tu|etes vous|t es|vous etes|tu es|parle a)\b.*\b(ia|robot|humain|humaine|vrai|vraie|reel|personne|intelligence|machine|chatgpt|bot)\b|qui (es tu|etes vous)/, /\b(are you|you are|you re|talking to|speaking to|is this)\b.*\b(ai|robot|human|real|person|intelligence|machine|chatgpt|bot)\b|who are you/],
  [/visite[rz]?\b|fai\w+ (moi )?(le|un) tour|tour (de la|du) (boutique|magasin)|montre\w* (moi )?(la boutique|le magasin|les rayons)/, /\bshow me (around|(the|your) (whole )?(shop|store|shelves))\b|\b(give|take) me (a|on a|for a) tour\b|\btour of the\b|\bvisit the (shop|store)\b/],
  [/\b(quiz|test|questionnaire)\b/, /\b(quiz|test|questionnaire)\b/],
  [/\b(payer|caisse|panier|encaisser|regler)\b/, /\b(pay|checkout|check out|till|basket|cart|purchase)\b/],
  [/livraison|livrer|livre\b|retour|rembours|promo|reduction|remise|solde|code |colis|commande\b|horaire|magasin physique|adresse|service client|telephone/, /deliver|shipping|\bship\b|\breturns?\b|refund|promo|discount|\bon sale\b|voucher|coupon|\bcode\b|parcel|\borders?\b|opening (hours|times)|physical (shop|store)|\baddress\b|customer (service|support)|phone number|telephone|special offers?/],
  [/miroir|essayer (sur moi|le maquillage|les teintes)/, /\bmirror\b(?! kiss)|\btry .{0,24}on (me|myself|my face)\b|\bon my face\b|\btry (the )?(make ?up|shades|it|this|that|them|one|some) on\b/],
  [/^(merci|au revoir|bye|a bientot|super|parfait|genial|top|ok|d accord|non merci)\b/, /^(thanks?|cheers|bye|goodbye|see you|great|perfect|awesome|lovely|cool|ok|okay|alright|no thank)\b/],
  [/^(bonjour|bonsoir|salut|hello|coucou|hey)\b/, /^(hello|hi|hey|good (morning|afternoon|evening)|bonjour|salut)\b/],
  [/\b(il|elle|celui|celle|ca|lui|ce|cette|le|la|premier|premiere)\b/, /\b(it|its|this|that|the|one|first)\b/],
  [/deuxieme|second/, /\bsecond\b/],
  [/troisieme/, /\bthird\b/],
  [/\bcontre|versus|\bvs\b|difference|compar/, /\bagainst\b|versus|\bvs\b|differen|compar/],
  [/combien|prix|coute|tarif/, /how much|\bprices?\b|\bcosts?\b/],
  [/contenance|taille|format|\bml\b/, /\bsizes?\b|capacity|\bformats?\b|\bml\b|\bvolume\b/],
  [/stock|dispo|epuise|reste/, /stock|availab|sold out|\bleft\b/],
  [/teinte|couleur|nuance/, /\bshades?\b|colou?r/],
  [/\bou (est|sont|se)|trouve|emmen|mene[rz]?\b|montre|amene|conduis/, /\bwhere\b|\bfind\b|\btake me\b|\bshow\b|\bbring me\b|\blead me\b/],
  [/c est quoi|parle|present|connai|dit|decri|quoi/, /\bwhat\b|\btell\b|\babout\b|\bknow\b|describ|\bexplain\b/],
  [/moins cher|plus abordable|trop cher|moins chere/, /cheaper|less expensive|more affordable|too expensive|too pricey/],
  [/(le|la|les) moins chere?s?|premier prix|(le|la|les) plus chere?s?/, /cheapest|lowest price|least expensive|most affordable|most expensive|priciest/],
  [/plus chere?/, /most expensive|priciest/],
  [/qu est ce que (vous|tu) (vend|avez|as|propos)|(vous|tu) (vendez|vends) quoi|quels? (rayons|types)|catalogue|gamme|c est quoi (cette|la) (boutique|marque)/, /what (do|can|are) you (sell|selling|offer)|what (do|have) you (have|got)$|what (kinds?|types?|sorts?|sections?) of|catalogue|\b(your|the) (whole |full )?range\b|what is (this|the) (shop|store|brand)/],
  [/\bautres?\b|autre chose|different/, /\bothers?\b|\banother\b|something else|anything else|different/],
  [/^autre chose\W*$/i, /^something else\W*$/i],
  [/^autre chose/i, /^something else/i],

  /* ---------- Recherche dans toutes les boutiques ---------- */
  plus(/poids|\bkilos?\b|regime|calorie|ventre|graisse|digest|transit|appetit|articul|immunit/, /weight|\bdiet|\bbelly\b|\btummy\b|\bstomach|\bfats?\b|\bjoints?\b|immun/),
  [/regard|cerne|poche|yeux|mine|teint|visage|\bpeau\b|maquill|parfum|odeur|sentir/, /\beyes?\b|dark circle|puff|\bglow|complexion|\bface\b|\bskin\b|make ?up|perfume|fragrance|\bscent|\bsmell/],
  [/(?:à |a |de |pour )?(?:moins de|max(?:imum)?|budget(?: de| max)?|jusqu['’]à|pas plus de|en dessous de|sous(?: les)?|plus de|au moins|à partir de)\s*\d+(?:[.,]\d+)?\s*(?:€|euros?)?/gi, /(?:for |at )?\b(?:under|below|less than|max(?:imum)?(?: of)?|budget(?: of| is| max)?|up to|(?:no |not )?more than|within|cheaper than|over|at least|above|starting from)\s*€?\s*\d+(?:[.,]\d+)?\s*(?:€|euros?)?/gi],
  [/\b\d+\s*(?:€|euros?)(?:\s*(?:max|maxi|maximum|ou moins))?/gi, /(?:€\s*\d+(?:[.,]\d+)?|\b\d+\s*(?:€|euros?))(?:\s*(?:max|maxi|maximum|or less|at most))?/gi],
  [/[,;]?\s*(?:mais |et )?(?:\bpas (?:trop |du tout |de |d['’])*|\bsans |\bje n['’]aime pas (?:le |la |les |l['’])?|\bje déteste (?:le |la |les |l['’])?)[\p{L}-]{3,}/giu, /[,;]?\s*(?:but |and )?(?:\bnot (?:too |very |so |that |a |any )*|\bwithout (?:any |a |the )?|\bno |\bnothing (?:too |very )*|\bI don['’]t (?:like|want) (?:any |the |too )*|\bI hate (?:the )?)[\p{L}-]{3,}/giu],
  [/^coffret/i, /\b(?:gift|set)\b/i],

  /* ---------- Voix ---------- */
  [/ Un complément alimentaire ne remplace.*$/, / A food supplement does not replace.*$/],

  // les mêmes dans les deux langues
  ...[/^(oud|spf|xl)$/i, / ! Cream Stick$/, /https?:|www\.|\.(fr|com)\b|[<>{}[\]`*#|]|@/i, /ies$/, /findahelpline\.com/g, /\b3 Wishes/g, /\bSPF\b/g].map((e) => [e, e]),
];

/** Morceaux de code dont la forme change avec la langue. Chacun doit être trouvé tel quel, sinon la génération s'arrête. */
export const retouches = {
  "ville/js/vendeur-savoir.js": [
    ["(c / 100).toFixed(2).replace('.', ',').replace(',00', '') + ' €'", "'€' + (c / 100).toFixed(2).replace('.00', '')"],
    // une fête garde sa majuscule au milieu d'une phrase
    ["const minuscule = (t) => t[0]", "const minuscule = (t) => t.startsWith('Christmas') ? t : t[0]"],
    ["'pinceau': 'pinceau',", "'pinceau': 'pinceau', 'keyring keychain key': 'keyring',"],
    // « a gift » ne demande pas un coffret de compléments (« gift set ») : il faut dire « set », comme « coffret » en français
    ["!mots(f.type).some((m) => Q.get(m) === 1)", "!mots(f.type).some((m) => m !== 'gift' && Q.get(m) === 1)"],
    // « glosses » et « gloss » doivent se rejoindre
    ["if (r.length > 4) r = r.replace(/[sx]$/, '')", "if (r.length > 4 && !r.endsWith('ss')) r = r.replace(/ies$/, 'y').replace(/(ss|sh|ch|x)es$/, '$1').replace(/s$/, '')"],
  ],
};

/** Prononciation anglaise de ce qui s'écrit autrement, à la place de la liste française. */
export const DIRE = `const DIRE = [
  [/\\b3114\\b/g, 'thirty-one fourteen'], [/\\b112\\b/g, 'one one two'], [/findahelpline\\.com/g, 'find a helpline dot com'],
  [/€\\s*(\\d+)\\.(\\d{2})/g, '$1 euros $2'], [/€\\s*(\\d+)/g, '$1 euros'], [/(\\d+)\\s*ml\\b/g, '$1 millilitres'], [/\\s&\\s/g, ' and '], [/\\bAI\\b/g, 'A.I.'], [/\\bN°\\s*/g, 'number '],
  [/\\b24H\\b/g, '24 hours'], [/ \\+(?=[.\\s])/g, ' plus'], [/\\b3 Wishes/g, 'Three Wishes'], [/\\bSPF\\b/g, 'S.P.F.'],
  [/\\s+([:.])/g, '$1'], [/’/g, "'"],
];`;

/** Textes de ces trois fichiers. */
export const textes = {
  // mots sans intérêt pour la recherche
  'a ai aime aimerais alors as au aussi autre aux avec avez avoir bien bon bonjour bonsoir ca ce cela ces cet cette chercher cherche chez choix choisir comme comment conseil conseiller conseillez dans de des dire dites du elle elles en entre est et etre eu fait faire faites faut il ils je jeune jour la le les leur lui ma mais me mes moi mon ne nos notre nous on ou par pas peu peut peux plus pour pouvez pourriez prendre prefere preferez produit produits propose proposer proposez puis quand que quel quelle quelles quels quelque qui quoi sa salut sans se ses si son sont sur svp ta te tes toi ton tous tout toute tres trop trouver tu un une veut veux voir voila voir voudrais vos votre voulez vous vraiment y idee truc chose offrir recherche besoin envie plait merci oui non suis serait soit genre type tones tons ton euro euros prix cher chere coute combien moins max maximum budget montrez montrer montre emmenez emmene mene ouest parfait super avez':
    'a about after all also am an and any anything are around as ask at be because been bit both bring but buy by can choose come could did do does doing don dont else expensive cheap euro euros ever every find fine for from get give go going good got great had has have he hello help her here hers hey hi him his how i idea if im in is isn it its just kind know let like ll look looking lot love make many match max maximum maybe me more most much my need new nice no not now of off ok on one only or our out over perfect please price prefer product products put quite re really recommend sell she should show so some someone something sort still suggest sure take tell than thank thanks that the their them then there these they thing things think this those to too try type under up us use very want was way we well what when where which who will wish with without would yes you young your yours budget less cost costs day today tone',
  // senteurs
  'fleuri floral fleur': 'flowery floral flower flowers blossom', 'floral fleuri fleur jasmin rose muguet ylang tiare hibiscus lotus magnolia neroli geranium': 'floral flower jasmine rose lily ylang tiare hibiscus lotus magnolia neroli geranium',
  'fruite fruit': 'fruity fruit fruits', 'fruite fruit poire mangue litchi prune cassis framboise peche pasteque figue pomme': 'fruity fruit pear mango lychee plum blackcurrant raspberry peach watermelon fig apple',
  'frais fraicheur leger agrume ete vivifiant tonique petillant': 'fresh freshness light citrus summer invigorating zesty sparkling', 'frais fraicheur agrume citron orange pamplemousse bergamote mandarine hesperide petillant vivacite': 'fresh freshness citrus lemon orange grapefruit bergamot mandarin sparkling lively',
  'gourmand sucre dessert patisserie': 'gourmand sweet sugary dessert pastry cake bakery', 'gourmand gourmandise vanille caramel chocolat cafe cacao amande pistache madeleine tonka': 'gourmand indulgence vanilla caramel chocolate coffee cocoa almond pistachio madeleine tonka',
  'boise bois masculin homme foret': 'woody wood woods masculine man men husband boyfriend dad father forest', 'boise bois cedre santal vetiver oud patchouli': 'woody wood cedar cedarwood sandalwood vetiver oud patchouli',
  'epice oriental chaud soir soiree hiver intense': 'spicy spice oriental warm evening night winter cosy cozy intense', 'epice oriental encens oud ambre poivre muscade cumin intense chaleur': 'spicy oriental incense oud amber pepper nutmeg cumin intense warmth',
  'soleil solaire plage vacances exotique monoi': 'sun sunny solar beach holiday holidays vacation exotic tropical monoi', 'solaire soleil monoi tiare sable mangue hibiscus': 'solar sun sunny monoi tiare sand mango hibiscus',
  'propre doux douceur discret poudre': 'clean soft gentle softness subtle discreet powdery', 'musc douceur doux delicat the lavande': 'musk softness soft delicate tea lavender',
  'cadeau offrir noel': 'gift present christmas xmas', 'coffret decouverte': 'gift set box discovery',
  'essayer tester echantillon decouvrir': 'try test sample samples discover', 'decouverte echantillon fiole': 'discovery sample vial',
  'savon douche': 'soap shower', 'gel douche savon': 'gel shower soap', 'corps cheveux': 'body hair', 'brume gel douche': 'mist gel shower',
  // physiomins
  'sale aperitif apero': 'savoury savory salty aperitif', 'aperitif chips tortilla barbecue sel veloute': 'savoury crisps tortilla barbecue salt soup',
  'sucre dessert gouter gourmand': 'sweet sugary dessert treat', 'chocolat vanille gaufrette biscuit madeleine brownie barre': 'chocolate vanilla wafer biscuit madeleine brownie bar',
  'encas collation snack grignoter': 'snack snacks nibble nibbles', 'barre snack biscuit gaufrette chips': 'bar snack biscuit wafer crisps',
  'matin petit dejeuner': 'morning breakfast', 'petit dejeuner muesli pain crepe tartiner': 'breakfast muesli bread pancake spread',
  'repas diner plat midi soupe chaud': 'meal dinner lunch supper dish soup hot', 'plat veloute soupe spaghetti milk shake': 'meal soup spaghetti bolognese milkshake',
  'boire boisson': 'drink drinks beverage', 'boisson infusion milk shake cappuccino chocolat chaud the tisane': 'drink herbal tea milkshake cappuccino hot chocolate',
  'fruit fruite': 'fruit fruity fruits', 'fraise citron cranberry grenade peche mangue fruits rouges': 'strawberry lemon cranberry pomegranate peach mango berries',
  'ville/js/vendeur-savoir.js::accessoire': 'accessory accessories', 'accessoire gourde shaker roller brosse': 'accessory bottle shaker roller brush',
  // jozz
  'cadeau offrir noel fete': 'gift present christmas xmas party', 'coffret noel cracker calendrier': 'gift set christmas cracker calendar',
  'levre bouche': 'lip lips mouth', 'levre rouge gloss baume huile crayon': 'lip lipstick gloss balm oil pencil',
  'ville/js/vendeur-savoir.js::mat': 'matt matte', 'mat veloute': 'matt velvety', 'brillant brillance glossy': 'shiny shine glossy', 'gloss brillance huile miroir': 'gloss shine oil mirror',
  'oeil yeux regard paupiere': 'eye eyes eyelid eyelids', 'yeux palette mascara eyeliner fard liner': 'eye palette mascara eyeliner eyeshadow liner', 'ville/js/vendeur-savoir.js::cil': 'lash lashes eyelash', 'mascara cil': 'mascara lashes', 'ville/js/vendeur-savoir.js::sourcil': 'brow brows eyebrow eyebrows',
  'teint peau joue bonne mine': 'complexion skin cheek cheeks face glow', 'teint blush bronzer highlighter poudre enlumineur': 'complexion blush bronzer highlighter powder foundation', 'ville/js/vendeur-savoir.js::cerne': 'concealer circles', 'cerne concealer': 'concealer circles',
  'ongle manucure': 'nail nails manicure', 'vernis ongle manucure': 'polish nail manicure',
  'chaud terre automne': 'warm earthy autumn fall', 'chaleur chaude sienne terre bronze': 'warmth warm sienna earth bronze', 'naturel discret nude': 'natural discreet subtle nude', 'nude neutre naturel': 'nude neutral natural', 'rose romantique': 'pink rosy romantic', 'rose rosee mauve': 'pink rosy mauve',
  'paillette fete soiree briller': 'glitter glittery party evening sparkle sparkly', 'paillete glitter fete irise': 'glittery glitter party iridescent', 'sac trousse ranger rangement voyage': 'bag pouch store storage travel', 'trousse vanity sac travel voyage': 'pouch vanity bag travel', 'ville/js/vendeur-savoir.js::pinceau': 'brush brushes',
  // pureden
  'sec deshydrate tiraille': 'dry dehydrated tight', 'seche deshydratee riche hydratant': 'dry dehydrated rich hydrating', 'gras brillant bouton imperfection': 'oily greasy shiny spot spots pimple pimples blemish blemishes', 'grasse imperfection matifiant purifiant': 'oily blemish mattifying purifying',
  'ride age mature': 'wrinkle wrinkles ageing aging mature', 'anti ride age jeunesse': 'anti wrinkle ageing youth', 'demaquiller demaquillant maquillage': 'makeup remover remove removing make', 'demaquillant micellaire lait maquillage waterproof': 'remover micellar milk make waterproof',
  'nettoyer laver nettoyant': 'clean cleanse wash cleanser cleansing', 'nettoyant gel lait lotion': 'cleanser gel milk lotion', 'soleil plage solaire bronzer protection ete': 'sun beach sunscreen suncream tan protection summer', 'solaire spf': 'sun spf',
  'oeil yeux cerne poche regard': 'eye eyes circles puffiness', 'yeux regard contour': 'eye eyes contour', 'ville/js/vendeur-savoir.js::main': 'hand', 'ville/js/vendeur-savoir.js::corps': 'body', 'ville/js/vendeur-savoir.js::cheveux': 'hair', 'cadeau offrir': 'gift present', 'coffret routine brume roll': 'gift set routine mist roll', 'odeur senteur parfum': 'smell scent perfume fragrance', 'brume parfumee eau aroma': 'mist scented water aroma', 'gommage exfoliant': 'scrub exfoliant exfoliator exfoliating', 'hydrater hydratant hydratation': 'hydrate hydrating moisturise moisturiser moisturizer moisturising hydration', 'hydratant hydratation': 'hydrating hydration',
  // noms trop courants pour désigner un produit à eux seuls (les noms français restent)
  'coffret palette barre mascara cure routine set kit trousse poudre creme soin masque serum brume parfum eau collection mini trio cracker bronzer crayon duo lipstick blush spray': 'coffret palette barre mascara cure routine set kit trousse poudre creme soin masque serum brume parfum eau collection mini trio cracker bronzer crayon duo lipstick blush spray gift box bar bars programme pouch powder cream care mask mist perfume scent water pencil soup drink crisps wafers biscuit muesli oil lotion gel milk roll sun face body hand hands eye lip lips hair protein high low sugar scented brush polish bag tea scrub cleanser remover for with and chocolate vanilla',
  'beaute jeunesse energie regulation elimination serenite immunite detox drainage booster drainant': 'beaute jeunesse energie regulation elimination serenite immunite detox drainage booster drainant beauty youth energy serenity immunity draining slimming hydrating essential concentration',
  // affirmations acceptées seulement si la fiche les contient
  'abricot acajou agrume aloe amande ambre anis argan argent avoine basilic benjoin bergamote beurre bio biologique bois boise bordeaux brun cacao cafe caramel cardamome cassis cedre certifie champagne chocolat citron coco collagene coton cuir cumin cruelty encens epice equitable fibre figue fleuri floral fraise framboise francais france fruite fumee geranium gingembre gluten gourmand grenade hibiscus hyaluronique hydratant hydrate iris irise jasmin jojoba karite lactose lait lavande lilas litchi longue lotus macadamia magnolia mandarine mangue marron mat matifiant matifie menthe metallise miel mineral monoi mure muguet musc muscade naturel neroli noisette nourrissant nude olive orange orchidee oriental oud paillete pamplemousse paraben pasteque patchouli peche pistache pivoine poire poivre pomme praline proteine prune recyclable repulpant rose rouge safran santal satine sesame silicone solaire spf sucre tenue the tiare tonka tubereuse vanille vegan vegetal vegetarien verveine vetiver violette vitamine waterproof ylang':
    'apricot mahogany citrus aloe almond amber anise aniseed argan silver oat oats basil benzoin bergamot butter organic wood woody burgundy brown cocoa coffee caramel cardamom blackcurrant cedar cedarwood certified champagne chocolate lemon lime coconut collagen cotton leather leathery cumin cruelty incense spicy spice spices fair fibre fig flowery floral flower flowers strawberry raspberry french france fruity fruit smoky smoke geranium ginger gluten gourmand pomegranate hibiscus hyaluronic hydrating hydrates moisturising iris iridescent jasmine jojoba shea lactose milk lavender lilac lychee long lasting lotus macadamia magnolia mandarin mango matt matte mattifying mint metallic honey mineral monoi blackberry lily musk musky nutmeg natural neroli hazelnut nourishing nourishes nude olive orange orchid oriental oud glittery glitter grapefruit paraben watermelon patchouli peach pistachio peony pear pepper apple praline protein plum recyclable plumping rose red saffron sandalwood satin sesame silicone spf sugar sweet tea tiare tonka tuberose vanilla vegan vegetal vegetarian verbena vetiver violet vitamin waterproof ylang pink gold golden black',
  // phrases
  'Nouveauté': 'New', 'dès ': 'from ', ' et ': ' and ',
  'Je suis une IA de boutique et je ne peux pas vous aider pour ça, mais des personnes le peuvent, tout de suite : en France, le 3114 répond jour et nuit, gratuitement. En cas de danger immédiat, appelez le 15 ou le 112.': 'I’m a shop AI and I can’t help you with this, but there are people who can, right now: in France, call 3114, free, day and night. In other countries, findahelpline.com lists free helplines. If you are in immediate danger, call 112 or your local emergency number.',
  'Pas besoin de coordonnées ici, et je préfère ne pas les lire : votre message n’a pas été envoyé. Dites-moi plutôt ce que vous cherchez.': 'No need for contact details here, and I’d rather not read them: your message has not been sent. Tell me what you’re looking for instead.',
  'Je suis une IA de boutique, je ne peux pas vous conseiller là-dessus. Parlez-en à un médecin : c’est la bonne personne, et cela vaut la peine de ne pas rester seul avec ça.': 'I’m a shop AI, I can’t advise you on this. Please talk to a doctor: they are the right person, and you don’t have to deal with this alone.',
  'Je suis l’IA de cette boutique, et je ne sais parler que de ses rayons. Dites-moi ce que vous cherchez, je vous y emmène.': 'I’m this shop’s AI, and I can only talk about its shelves. Tell me what you’re looking for and I’ll take you there.',
  'Restons courtois. Si vous cherchez un produit de la boutique, je suis là pour ça.': 'Let’s keep it polite. If you’re looking for a product from the shop, I’m here for that.',
  'Je suis une IA de boutique et je ne donne pas d’avis médical : grossesse, allergie, traitement ou symptôme, c’est à un médecin ou à un pharmacien de répondre. La composition complète est sur la fiche officielle de chaque produit.': 'I’m a shop AI and I don’t give medical advice: for pregnancy, allergies, treatments or symptoms, please ask a doctor or a pharmacist. The full ingredients are on each product’s official page.',
  'Je ne choisis pas un complément alimentaire à partir d’un besoin de santé : je suis une IA, pas une diététicienne. Un médecin, un pharmacien ou le suivi diététique de la marque sauront vous répondre. Je peux en revanche vous montrer un rayon, ou un produit dont vous me donnez le nom.': 'I don’t choose a food supplement based on a health need: I’m an AI, not a dietitian. A doctor, a pharmacist or the brand’s dietary support can answer you. I can show you a section though, or a product you give me the name of.',
  'Je suis une IA et je ne promets pas d’effet sur le bien-être ou la santé. Je peux vous montrer le rayon aromathérapie, et les fiches officielles donnent les précautions d’emploi.': 'I’m an AI and I don’t promise any effect on well-being or health. I can show you the aromatherapy section, and the official pages give the precautions for use.',
  'Un complément alimentaire ne remplace pas une alimentation variée et équilibrée. Précautions et dose : fiche officielle, ou avis d’un professionnel de santé.': 'A food supplement does not replace a varied, balanced diet. Precautions and dose: official page, or advice from a health professional.',
  ', {0} teintes': ', {0} shades', ' Ce qu’en dit la marque : « {0} »': ' What the brand says: “{0}”', ' Il est épuisé en ligne en ce moment.': ' It is currently sold out online.',
  'Je suis une intelligence artificielle, pas une personne. Je réponds d’après le catalogue de la boutique, et je peux me tromper : la fiche officielle fait foi.': 'I’m an artificial intelligence, not a person. I answer from the shop’s catalogue, and I can be wrong: the official page is the reference.',
  'Avec plaisir, suivez-moi : je vous présente les rayons un par un.': 'With pleasure, follow me: I’ll show you the shelves one by one.',
  'Trois questions, et je vous propose un parfum.': 'Three questions, and I’ll suggest a perfume.',
  'Ici, l’achat est un jeu : la commande est fictive. Pour acheter vraiment, le panier et chaque fiche ouvrent le site de la marque.': 'Here, buying is a game: the order is fictional. To buy for real, the cart and each product page open the brand’s website.',
  'Je n’ai pas cette information, et je préfère ne pas l’inventer. Le site officiel de la marque donne la livraison, les retours et les offres du moment.': 'I don’t have that information, and I’d rather not make it up. The brand’s official website gives delivery, returns and current offers.',
  'Le miroir d’essayage est dans la boutique : il pose les teintes sur votre visage avec la caméra, et rien n’est envoyé ni enregistré. Prenez aussi un produit en main, puis « Essayer sur moi ».': 'The try-on mirror is in the shop: it puts the shades on your face with the camera, and nothing is sent or recorded. You can also pick up a product, then “Try it on me”.',
  'Avec plaisir. Je reste au comptoir si vous avez besoin de moi.': 'My pleasure. I’ll be at the counter if you need me.',
  'Bonjour ! Qu’est-ce qui vous ferait plaisir ? Donnez-moi une envie, un budget ou un nom de produit.': 'Hello! What would you like? Give me an idea, a budget or a product name.',
  '{0} en {1} ml{2}': '{0} for {1} ml{2}', ' (épuisé en ligne)': ' (sold out online)', '{0} : {1}.': '{0}: {1}.', '{0} est à {1}.': '{0} costs {1}.',
  '{0} existe en {1} ml.': '{0} comes in {1} ml.', 'Le catalogue ne donne qu’une présentation pour {0}.': 'The catalogue gives only one size for {0}.',
  '{0} était disponible en ligne à la dernière lecture du site ; la fiche officielle le confirme.': '{0} was available online when the website was last read; the official page will confirm it.', '{0} est épuisé en ligne à la dernière lecture du site.': '{0} was sold out online when the website was last read.',
  '{0} existe en {1} teintes : {2}.': '{0} comes in {1} shades: {2}.', 'Le catalogue ne détaille pas de teintes pour {0}.': 'The catalogue doesn’t list any shades for {0}.', '{0} est en rayon, je vous y emmène.': '{0} is on the shelf, I’ll take you there.',
  'Moins cher, dans le même rayon : {0}.': 'Cheaper, in the same section: {0}.', 'Dans ce type de produit, je n’ai pas moins cher que {0}.': 'For this type of product, I have nothing cheaper than {0}.',
  '{0} : {1}, à {2}. Ensuite : {3}.': '{0}: {1}, {2}. Then: {3}.', 'Le moins cher': 'The cheapest', 'Le plus cher': 'The most expensive',
  'En rayon : {0}. Qu’est-ce qui vous tente ?': 'On the shelves: {0}. What takes your fancy?',
  'Dans votre budget de {0}, je vous montrerais': 'Within your budget of {0}, I’d show you', 'D’après les fiches, le plus proche serait': 'Going by the product pages, the closest would be', 'D’après les fiches, je regarderais': 'Going by the product pages, I’d look at',
  ' Sinon : {0}.': ' Otherwise: {0}.',
  'Je n’ai rien trouvé à moins de {0} pour cette demande. Un autre budget, ou une autre envie ?': 'I found nothing under {0} for this request. Another budget, or another idea?',
  'Je n’ai pas trouvé ça dans nos rayons. Dites-le autrement : une envie, un budget, ou le nom d’un produit.': 'I couldn’t find that on our shelves. Put it another way: an idea, a budget, or a product name.',
  'Je ne choisis aucun produit pour un besoin de santé : un médecin ou un pharmacien saura vous répondre.': 'I don’t choose any product for a health need: a doctor or a pharmacist can answer you.',
  'J’ai trouvé : {0}.': 'I found: {0}.', 'Ici, vous avez : {0}.': 'Here, you have: {0}.',
};
