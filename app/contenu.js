/* Passages où la Septante et l'hébreu ne disent pas la même chose : [Septante, Nouveau Testament, ce qui change, explication] */
const ECARTS = [
[
"PSA 39.7",
"HEB 10.5",
"un corps",
"Le grec dit « tu m'as formé un corps » (σῶμα). L'hébreu dit « tu m'as ouvert les oreilles ». La lettre aux Hébreux bâtit tout son enseignement sur la lecture grecque."
],
[
"ISA 61.1",
"LUK 4.18",
"aux aveugles la vue",
"Le grec promet « aux aveugles le recouvrement de la vue ». L'hébreu dit « aux prisonniers la délivrance ». Jésus lit la phrase grecque à Nazareth. « Renvoyer libres les opprimés » vient, lui, d'Isaïe 58.6 en grec."
],
[
"ISA 58.6",
"LUK 4.18",
"renvoyer libres",
"Le grec porte ici ἀπόστελλε τεθραυσμένους ἐν ἀφέσει, « renvoie libres ceux qui sont brisés » : Luc 4.18 joint ces mots à Isaïe 61."
],
[
"ISA 7.14",
"MAT 1.23",
"la vierge",
"Le grec dit παρθένος, « vierge ». L'hébreu ʿalmah désigne une jeune femme."
],
[
"ISA 9.6",
"",
"Ange du grand conseil",
"Le grec du Vaticanus donne un seul titre, « Messager du grand conseil ». L'hébreu en donne plusieurs : Admirable, Conseiller, Dieu puissant, Père éternel, Prince de la paix."
],
[
"ISA 6.10",
"MAT 13.15",
"le cœur s'est épaissi",
"En grec, le peuple a lui-même fermé ses yeux. En hébreu, le prophète reçoit l'ordre de l'endurcir. Matthieu et les Actes suivent le grec."
],
[
"ISA 10.22",
"ROM 9.27",
"sera sauvé",
"Le grec dit que le reste « sera sauvé », l'hébreu qu'il « reviendra »."
],
[
"ISA 11.10",
"ROM 15.12",
"les nations espéreront",
"Le grec dit que les nations « espéreront en lui », l'hébreu qu'elles le chercheront. Paul cite le grec."
],
[
"ISA 28.16",
"1PE 2.6",
"ne sera pas confondu",
"Le grec dit « ne sera pas couvert de honte », l'hébreu « n'aura point hâte de fuir »."
],
[
"ISA 29.13",
"MAT 15.8",
"en vain ils m'honorent",
"« C'est en vain qu'ils m'honorent » ne se trouve que dans le grec, que Jésus cite en Matthieu et en Marc."
],
[
"ISA 29.14",
"1CO 1.19",
"je perdrai la sagesse",
"Le grec fait parler Dieu : « je perdrai la sagesse des sages ». L'hébreu dit que cette sagesse périra."
],
[
"ISA 40.5",
"LUK 3.6",
"le salut de Dieu",
"« Toute chair verra le salut de Dieu » est la lecture grecque. L'hébreu dit : « toute chair la verra » (la gloire)."
],
[
"ISA 42.4",
"MAT 12.21",
"en son nom",
"Le grec dit que les nations espéreront « en son nom » ; l'hébreu que les îles espéreront « en sa loi »."
],
[
"ISA 45.23",
"ROM 14.11",
"toute langue confessera",
"Le grec dit que toute langue confessera ou jurera par Dieu, selon les manuscrits ; Paul cite cette forme."
],
[
"ISA 52.5",
"ROM 2.24",
"à cause de vous",
"« À cause de vous » et « parmi les nations » sont dans le grec, absents de l'hébreu."
],
[
"ISA 53.4",
"MAT 8.17",
"nos péchés",
"Le grec dit « il porte nos péchés », l'hébreu « nos souffrances ». Matthieu suit ici l'hébreu, et 1 Pierre 2.24 rejoint le grec."
],
[
"ISA 53.7",
"ACT 8.32",
"comme une brebis",
"L'eunuque éthiopien lit Isaïe dans les mots de la Septante."
],
[
"ISA 53.8",
"ACT 8.33",
"dans son humiliation",
"Le grec dit « dans son humiliation, son jugement a été enlevé ». L'hébreu parle d'oppression et de jugement."
],
[
"ISA 59.20",
"ROM 11.26",
"il éloignera les impiétés",
"En grec, le libérateur éloigne lui-même les impiétés de Jacob. En hébreu, il vient pour ceux qui se détournent du péché."
],
[
"ISA 65.1",
"ROM 10.20",
"je me suis manifesté",
"Paul cite le grec d'Isaïe."
],
[
"PSA 4.5",
"EPH 4.26",
"irritez-vous et ne péchez pas",
"Le grec dit « mettez-vous en colère, et ne péchez pas ». L'hébreu peut se lire « tremblez »."
],
[
"PSA 8.3",
"MAT 21.16",
"la louange",
"Le grec dit « tu as préparé une louange », l'hébreu « tu as fondé une force ». La réponse de Jésus s'appuie sur la louange."
],
[
"PSA 8.6",
"HEB 2.7",
"les anges",
"Le grec dit « un peu moindre que les anges ». L'hébreu porte ʾelohim, « Dieu » ou « les êtres divins »."
],
[
"PSA 13.3",
"ROM 3.13",
"le sépulcre ouvert",
"Le Vaticanus porte ici une longue suite absente de l'hébreu du psaume. On la retrouve en Romains 3.13-18."
],
[
"PSA 15.10",
"ACT 2.27",
"la corruption",
"Le grec dit « voir la corruption ». L'hébreu shahat peut signifier la fosse. Pierre et Paul fondent sur ce mot l'annonce de la résurrection."
],
[
"PSA 18.5",
"ROM 10.18",
"leur voix",
"Le grec dit « leur son, leur voix », l'hébreu reçu « leur cordeau, leur ligne »."
],
[
"PSA 21.17",
"",
"ils ont percé",
"Le grec dit « ils ont percé mes mains et mes pieds ». Le texte hébreu traditionnel se lit « comme un lion, mes mains et mes pieds ». Segond suit ici la lecture « percé »."
],
[
"PSA 50.6",
"ROM 3.4",
"que tu triomphes",
"Le grec dit « afin que tu triomphes quand on te juge », l'hébreu « sans reproche dans ton jugement »."
],
[
"PSA 67.19",
"EPH 4.8",
"des dons",
"Le grec et l'hébreu disent « tu as reçu des dons ». Paul écrit « il a donné des dons »."
],
[
"PSA 68.23",
"ROM 11.9",
"leur table",
"Le grec ajoute « rétribution » et « occasion de chute », que Paul reprend."
],
[
"PSA 94.8",
"HEB 3.8",
"la révolte",
"Le grec traduit Meriba et Massa : « la révolte » et « l'épreuve ». L'hébreu garde les noms de lieux."
],
[
"PSA 96.7",
"HEB 1.6",
"ses anges",
"Le grec dit « adorez-le, vous tous ses anges », l'hébreu « tous les dieux se prosternent devant lui »."
],
[
"PSA 101.26",
"HEB 1.10",
"toi, Seigneur",
"Le mot « Seigneur » (κύριε) est dans le grec de ce verset, pas dans l'hébreu. Hébreux 1.10 applique la phrase au Fils."
],
[
"PSA 103.4",
"HEB 1.7",
"ses anges, des esprits",
"Le grec dit qu'il fait de ses anges des esprits. L'hébreu peut se lire : il fait des vents ses messagers."
],
[
"PSA 109.3",
"",
"je t'ai engendré",
"Le grec dit « du sein, avant l'étoile du matin, je t'ai engendré ». L'hébreu, difficile, parle de la rosée de la jeunesse."
],
[
"DEU 32.8",
"",
"les anges de Dieu",
"Le grec dit « selon le nombre des anges de Dieu », l'hébreu reçu « des enfants d'Israël ». Un manuscrit de Qumrân appuie la lecture ancienne « fils de Dieu »."
],
[
"DEU 32.43",
"HEB 1.6",
"que les fils de Dieu l'adorent",
"Le verset grec est bien plus long. L'appel aux êtres célestes à se prosterner manque dans l'hébreu reçu, mais un manuscrit hébreu de Qumrân en garde une forme."
],
[
"GEN 2.2",
"",
"le sixième jour",
"Le grec dit que Dieu acheva ses œuvres « le sixième jour », l'hébreu « le septième »."
],
[
"GEN 4.8",
"",
"allons dans la plaine",
"Le grec donne la parole de Caïn : « Allons dans la plaine. » Elle manque dans l'hébreu reçu."
],
[
"GEN 47.31",
"HEB 11.21",
"son bâton",
"Les mêmes consonnes hébraïques se lisent « bâton » (grec) ou « lit » (hébreu vocalisé)."
],
[
"GEN 46.27",
"ACT 7.14",
"soixante-quinze",
"Le grec compte soixante-quinze personnes, l'hébreu soixante-dix. Étienne donne le nombre grec."
],
[
"GEN 49.10",
"",
"l'attente des nations",
"Le grec dit « il est l'attente des nations », l'hébreu « à lui l'obéissance des peuples »."
],
[
"EXO 1.5",
"ACT 7.14",
"soixante-quinze",
"Même différence de nombre qu'en Genèse 46.27."
],
[
"EXO 3.14",
"REV 1.8",
"Celui qui est",
"Le grec dit ὁ ὤν, « Celui qui est », expression que reprend l'Apocalypse."
],
[
"PRO 3.12",
"HEB 12.6",
"il frappe de verges",
"Le grec dit « il frappe de verges tout fils qu'il accueille », l'hébreu « comme un père l'enfant qu'il chérit »."
],
[
"PRO 3.34",
"JAS 4.6",
"Dieu résiste aux orgueilleux",
"Le grec dit « il résiste aux orgueilleux », l'hébreu « il se moque des moqueurs »."
],
[
"PRO 11.31",
"1PE 4.18",
"à peine sauvé",
"Le grec dit « si le juste est sauvé avec peine ». L'hébreu parle de rétribution sur la terre."
],
[
"JOB 42.17",
"",
"il ressuscitera",
"Le grec ajoute : « il est écrit qu'il ressuscitera avec ceux que le Seigneur ressuscite. »"
],
[
"HOS 13.14",
"1CO 15.55",
"ton aiguillon",
"Le grec dit « où est ton aiguillon ? », l'hébreu « où est ta destruction ? »"
],
[
"AMO 5.26",
"ACT 7.43",
"la tente de Moloch",
"Étienne cite la forme grecque, avec Moloch et l'astre Raiphan."
],
[
"AMO 9.12",
"ACT 15.17",
"le reste des hommes",
"Le grec dit « afin que le reste des hommes me cherche », l'hébreu « afin qu'ils possèdent le reste d'Édom ». Jacques s'appuie sur le grec au concile de Jérusalem."
],
[
"JOL 2.32",
"ROM 10.13",
"annonciateurs de bonne nouvelle",
"Le grec parle de ceux qui reçoivent la bonne nouvelle, l'hébreu des réchappés."
],
[
"HAB 1.5",
"ACT 13.41",
"voyez, vous qui méprisez",
"Le grec s'adresse aux « contempteurs », l'hébreu dit « parmi les nations ». Paul cite le grec à Antioche."
],
[
"HAB 2.4",
"HEB 10.38",
"s'il recule",
"Le grec dit « s'il recule, mon âme ne se complaît pas en lui » et « par ma fidélité ». L'hébreu dit « par sa foi »."
],
[
"ZEC 12.10",
"JHN 19.37",
"celui qu'ils ont percé",
"Ici Jean suit l'hébreu, « percé ». Le grec du Vaticanus dit « insulté »."
],
[
"JER 38.32",
"HEB 8.9",
"je les ai délaissés",
"Le grec dit « et moi, je ne me suis plus soucié d'eux », l'hébreu « quoique je fusse leur maître ». C'est le chapitre 31 de l'hébreu."
]
];
/* [Nouveau Testament, Septante, remarque] */
const CITATIONS = [
["MAT 1.23","ISA 7.14","Matthieu suit le grec παρθένος, « vierge »."],["MAT 3.3","ISA 40.3","Les quatre Évangiles appliquent ce verset à Jean Baptiste."],["MAT 4.4","DEU 8.3","Réponse de Jésus au tentateur, dans les termes de la Septante."],["MAT 4.10","DEU 6.13",""],["MAT 13.14","ISA 6.9","Citation presque littérale du grec d'Ésaïe."],["MAT 21.16","PSA 8.3","Le grec dit « louange » là où l'hébreu dit « force » : l'argument de Jésus repose sur la Septante."],["MAT 21.42","PSA 117.22","La pierre rejetée devenue pierre d'angle."],["MAT 22.44","PSA 109.1","Le verset de l'Ancien Testament le plus cité dans le Nouveau."],["LUK 4.18","ISA 61.1","« Aux aveugles le retour à la vue » vient du texte grec."],["JHN 12.38","ISA 53.1",""],["JHN 19.24","PSA 21.19","Citation mot pour mot."],["ACT 2.17","JOL 2.28","Pierre à la Pentecôte."],["ACT 2.27","PSA 15.10","Le grec dit « corruption » (διαφθορά), base de l'argument sur la résurrection."],["ACT 8.32","ISA 53.7","Le passage que lisait l'eunuque éthiopien, en grec."],["ACT 13.47","ISA 49.6",""],["ACT 15.17","AMO 9.12","Le grec dit « le reste des hommes » là où l'hébreu dit « le reste d'Édom »."],["ROM 1.17","HAB 2.4","La Septante porte « de ma fidélité »."],["ROM 3.4","PSA 50.6",""],["ROM 4.3","GEN 15.6","Citation presque mot pour mot."],["ROM 4.7","PSA 31.1",""],["ROM 10.13","JOL 2.32",""],["ROM 10.18","PSA 18.5",""],["ROM 11.34","ISA 40.13",""],["1CO 15.55","HOS 13.14","Paul adapte librement le grec d'Osée."],["2CO 6.2","ISA 49.8",""],["GAL 3.8","GEN 18.18",""],["EPH 4.26","PSA 4.5","« Mettez-vous en colère et ne péchez pas » est la lecture grecque."],["HEB 1.5","PSA 2.7",""],["HEB 1.6","DEU 32.43","La phrase se trouve dans la Septante, non dans le texte hébreu traditionnel."],["HEB 1.8","PSA 44.7",""],["HEB 1.10","PSA 101.26",""],["HEB 2.7","PSA 8.6","Le grec dit « les anges »."],["HEB 8.8","JER 38.31","L'alliance nouvelle ; chapitre 31 dans les Bibles traduites de l'hébreu."],["HEB 10.5","PSA 39.7","« Tu m'as formé un corps » est la lecture grecque ; l'hébreu dit « tu m'as creusé des oreilles »."],["HEB 11.21","GEN 47.31","Le grec lit « bâton » là où l'hébreu vocalisé lit « lit »."],["HEB 12.6","PRO 3.12",""],["JAS 4.6","PRO 3.34","« Dieu résiste aux orgueilleux » suit le grec."],["1PE 1.24","ISA 40.6",""],["1PE 2.6","ISA 28.16",""],["1PE 2.22","ISA 53.9",""]
];
