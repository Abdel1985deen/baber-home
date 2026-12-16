// Catalogue Baber home BH — [nom, prix FCFA, durée en minutes, tendance(1)]
// Les prix sont des PRIX DE BASE à ajuster selon votre marché.
const R={
F:{
"Tresses & braids":[["Knotless braids (moyennes)",15000,300,1],["Knotless braids (petites)",20000,420,1],["Knotless braids XL / jumbo",12000,180,1],["Boho knotless (avec boucles)",20000,360,1],["Boho knotless bob (carré)",15000,240,1],["Goddess braids",18000,300,1],["Fulani braids",12000,210,1],["Fulani boho (boucles)",15000,270,1],["Box braids classiques",10000,300,0],["Jumbo box braids",8000,150,0],["Micro braids",25000,480,0],["Triangle braids",12000,240,0],["Lemonade braids",15000,240,1],["Bora bora braids",18000,300,1],["Braided bob (tresses carré)",15000,240,1],["Tresses avec perles",14000,270,0]],
"Twists & locks":[["Passion twists",15000,270,1],["Spring twists",12000,240,0],["Senegalese twists",13000,270,0],["Marley twists",10000,240,0],["Faux locs",15000,300,0],["Butterfly locs",18000,300,1],["Soft locs",16000,300,0],["Crochet locs",14000,240,0],["Mini twists (naturels)",10000,240,0],["Vanilles (naturelles)",6000,150,0],["Vanilles avec rajouts",8000,180,0],["Bantu knots",5000,120,1]],
"Nattes & cornrows":[["Nattes collées simples",4000,90,0],["Nattes collées avec motifs",7000,150,1],["Cornrows droites",4000,90,0],["Cornrows avec rajouts",6000,150,0],["Stitch braids",10000,180,1],["Feed-in braids",8000,150,0],["Ghana braids",8000,150,0],["Tresses en spirale / cercle",8000,150,0],["Nattes + chignon",6000,120,0],["Queue de cheval tressée",7000,120,1],["Crochet braids",12000,210,1]],
"Tissage & perruques":[["Pose de tissage (closure)",7000,120,0],["Tissage complet (sew-in)",9000,180,0],["Pose frontal lace",12000,150,1],["Tissage bob",8000,120,1],["Tissage curly (boucles)",9000,180,0],["Pose de perruque (lace wig)",6000,90,1],["Personnalisation de perruque",8000,120,0],["Lavage & coiffage de perruque",5000,90,0],["Pose d’extensions clip-in",5000,60,0],["Queue de cheval (extension)",4000,60,1]],
"Lissage & soins":[["Défrisage",7000,150,0],["Brushing",3000,60,0],["Lissage brésilien",20000,240,0],["Lissage kératine / tanin",20000,210,0],["Shampoing + mise en plis",3000,60,0],["Soin hydratant (masque)",3500,60,0],["Soin protéiné",5000,75,0],["Boucles (fer / bigoudis)",3000,60,0],["Twist-out / boucles définies",4000,90,0],["Coiffure afro naturelle",3500,60,0]],
"Coupes femme":[["Coupe femme",2500,45,0],["Coupe pixie / TWA",3500,60,1],["Coupe carré (bob)",3500,60,1],["Dégradé femme",3500,60,0]],
"Coloration":[["Coloration complète",8000,120,0],["Mèches / balayage",15000,180,0],["Décoloration",12000,150,0],["Ombré / highlights",14000,150,1]],
"Mariage & fêtes":[["Coiffure de mariée",25000,180,0],["Coiffure d’invitée",8000,90,0],["Chignon",6000,75,0],["Coiffure de cérémonie (tressée)",10000,120,0]],
"Enfants (filles)":[["Coupe fille",2000,30,0],["Nattes enfants",2500,60,0],["Cornrows enfants",3000,75,0],["Vanilles enfants",3500,90,0],["Box braids enfants",5000,150,0],["Coiffure enfant avec perles",4000,90,0]]
},
H:{
"Dégradés & fades":[["Taper fade",2500,40,1],["Low taper",2000,35,1],["Low fade",2500,40,0],["Mid fade",2500,40,1],["High fade",2500,40,0],["Skin / bald fade",3000,45,0],["Drop fade",3000,45,0],["Burst fade",3000,45,1],["Temp / temple fade",2500,40,1],["Mohawk fade",3000,45,0],["Taper fade + texture dessus",3000,45,1]],
"Coupes classiques":[["Coupe simple (tondeuse)",1500,25,0],["Coupe brosse (crew cut)",2000,30,0],["Coupe César",2000,30,0],["Coupe aux ciseaux",2500,40,0],["Coupe + shampoing",2500,40,0],["Mullet moderne",3500,50,1],["Coupe frange (boy bangs)",3000,45,1],["Pompadour / banane",3500,50,0],["Rasé complet",1000,20,0]],
"Afro & waves":[["Afro court (TWA)",2000,30,0],["Afro volume (blowout)",3500,50,0],["High-top fade",3500,50,0],["360 waves",3500,45,1],["Waves (brossage)",3000,40,0],["Boucles dessus (curly top)",3500,45,1],["Line-up / shape up",1500,20,0],["Motif / dessin sur cheveux",2000,30,0]],
"Twists, tresses & locks":[["Cornrows homme",4000,90,0],["Cornrows avec motifs",6000,120,1],["Stitch braids homme",7000,120,1],["Twists (vanilles)",5000,120,1],["Sponge twists (éponge)",3000,45,0],["Mini twists",8000,180,0],["Box braids homme",8000,180,0],["Départ de locks",12000,240,0],["Retwist de locks",5000,90,0],["Entretien locks + shampoing",6000,120,0]],
"Barbe & soins":[["Taille de barbe",1000,20,0],["Barbe + line-up",1500,25,0],["Rasage traditionnel",2000,30,0],["Coupe + barbe",3000,50,1],["Soin du cuir chevelu",3000,40,0],["Coloration de barbe",3000,40,0]],
"Coloration":[["Coloration noire / brune",4000,60,0],["Décoloration (blond / platine)",8000,120,1],["Mèches / highlights",6000,90,0],["Couvrir les cheveux gris",4000,60,0]],
"Enfants (garçons)":[["Coupe garçon",1500,25,0],["Coupe garçon dégradé",2000,30,0],["Cornrows garçon",3000,60,0],["Twists garçon",3000,60,0]]
}};
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const out=[];for(const s of ['F','H'])for(const c in R[s])for(const [n,p,m,t] of R[s][c])out.push({id:s.toLowerCase()+'-'+slug(n),s,c,n,p,m,t});
module.exports=out;
