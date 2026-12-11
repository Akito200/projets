// Contenu éditorial des « univers » (une page par gamme) + arbre de décision du guide « Choisir mon huile ».
// Textes rédigés à partir de connaissances techniques générales (viscosité SAE, normes API/ACEA/JASO, ISO 22241…).
// Aucune caractéristique n'est attribuée à un produit MIDAN : les spécifications réelles restent celles des fiches produits.

const U = {
  automobile: {
    kicker: 'Voitures & utilitaires',
    title: 'Huiles moteur pour voitures et utilitaires',
    lead: "Essence, diesel, turbo, véhicule récent ou à fort kilométrage : la bonne huile est celle dont la viscosité et les normes correspondent à ce que demande votre constructeur.",
    facts: [['5W-30 · 5W-40 · 10W-40', 'Les grades les plus courants'], ['API · ACEA', 'Normes à vérifier'], ['Carnet d’entretien', 'La référence pour choisir']],
    steps: [
      ['Ouvrez le carnet d’entretien', 'Il indique la viscosité (par exemple 5W-30) et les normes exigées (ACEA, API ou homologation constructeur). C’est le point de départ.'],
      ['Identifiez votre moteur', 'Essence ou diesel, atmosphérique ou turbo. Un moteur diesel avec filtre à particules demande généralement une huile à faible teneur en cendres (famille ACEA « C »).'],
      ['Tenez compte de l’âge et du kilométrage', 'Un moteur récent est conçu pour des huiles plutôt fluides. Un moteur ancien ou très kilométré peut s’accommoder d’une viscosité plus élevée si le constructeur l’autorise.'],
      ['Adaptez à votre usage', 'Chaleur, circulation dense, trajets courts ou charges lourdes sollicitent davantage l’huile : rapprochez les vidanges.'],
    ],
    faq: [
      ['Que signifie 5W-30 ?', 'Le premier chiffre suivi de « W » (winter) indique la fluidité à froid : plus il est bas, plus l’huile circule vite au démarrage. Le second chiffre indique la viscosité à chaud, moteur en température.'],
      ['Peut-on mélanger deux huiles moteur ?', 'En appoint ponctuel, c’est possible si la viscosité et les normes sont compatibles. Pour une vidange, mieux vaut rester sur une seule huile conforme aux préconisations du constructeur.'],
      ['À quelle fréquence faut-il vidanger ?', 'Suivez le carnet d’entretien. Les intervalles courants se situent souvent entre 10 000 et 15 000 km, et sont à raccourcir en usage sévère (chaleur, ville, poussière, trajets courts).'],
    ],
  },
  'poids-lourds': {
    kicker: 'Camions, bus & flottes',
    title: 'Huiles moteur pour poids lourds',
    lead: "Les moteurs diesel de camions, de bus et d'autocars travaillent longtemps et à forte charge. Leur huile doit respecter la norme et l'homologation du constructeur, et tenir sur la durée.",
    facts: [['15W-40 · 10W-40', 'Grades courants en poids lourds'], ['ACEA « E » · API « C »', 'Familles diesel à repérer'], ['Homologations', 'MAN, Volvo, DAF, Scania, Mercedes…']],
    steps: [
      ['Repérez la norme exigée', 'Pour les moteurs diesel poids lourds, cherchez la famille ACEA « E » (E4, E6, E7, E9…) ou les niveaux API de la série « C » indiqués par le constructeur.'],
      ['Vérifiez l’homologation constructeur', 'Beaucoup de marques imposent leur propre spécification en plus des normes générales. Elle figure dans le manuel du véhicule.'],
      ['Choisissez la viscosité', 'Le 15W-40 reste très répandu ; le 10W-40 est une alternative lorsque le constructeur l’autorise, notamment pour mieux démarrer à froid.'],
      ['Planifiez les vidanges', 'Intervalle constructeur, mais aussi conditions réelles : charge, chaleur, poussière, kilométrage annuel. Pour une flotte, un suivi régulier fait gagner en fiabilité.'],
    ],
    faq: [
      ['Que veut dire la lettre « E » dans ACEA ?', 'Dans la classification ACEA, la série « E » regroupe les huiles destinées aux moteurs diesel de poids lourds. Le chiffre qui suit indique le niveau de performance.'],
      ['Puis-je utiliser la même huile pour toute ma flotte ?', 'Seulement si tous les véhicules acceptent la même norme et la même viscosité. Vérifiez chaque marque et chaque génération de moteur.'],
      ['Mon camion est équipé d’un système SCR : que dois-je savoir ?', 'Les moteurs SCR utilisent de l’AdBlue en complément du carburant. L’AdBlue ne remplace pas l’huile moteur : ce sont deux fluides distincts, à contrôler séparément.'],
    ],
  },
  moto: {
    kicker: 'Motos & scooters',
    title: 'Huiles pour motos et scooters',
    lead: "Un moteur 2 temps et un moteur 4 temps n'ont pas les mêmes besoins. Identifiez votre type de moteur, puis la norme demandée par le constructeur.",
    facts: [['2T · 4T', 'Deux technologies, deux huiles'], ['JASO', 'Norme moto à vérifier'], ['20W-50', 'Grade courant en 4T']],
    steps: [
      ['2 temps ou 4 temps ?', 'En 2 temps, l’huile est brûlée avec le carburant (mélange ou graissage séparé). En 4 temps, elle reste dans le carter et lubrifie aussi souvent la boîte et l’embrayage.'],
      ['Regardez la norme JASO', 'Pour les 4 temps, les normes JASO (MA, MB…) précisent la compatibilité avec l’embrayage à bain d’huile. Pour les 2 temps, ce sont les niveaux JASO « F ».'],
      ['Respectez le dosage en 2 temps', 'Suivez la proportion indiquée par le constructeur si vous préparez un mélange ; un excès comme un manque abîme le moteur.'],
      ['Adaptez la fréquence à votre usage', 'Ville, chaleur, conduite sportive ou charge importante : plus l’usage est sévère, plus la vidange doit être rapprochée.'],
    ],
    faq: [
      ['Puis-je mettre une huile auto dans ma moto 4 temps ?', 'Ce n’est pas recommandé : certaines huiles auto contiennent des additifs qui peuvent faire patiner un embrayage à bain d’huile. Choisissez une huile conforme à la norme JASO demandée.'],
      ['Comment savoir si mon scooter est 2 temps ou 4 temps ?', 'Le manuel le précise. Un moteur 2 temps possède en général un réservoir d’huile séparé ; un 4 temps a une jauge et un bouchon de vidange sur le carter.'],
      ['Quelle viscosité pour une moto 4 temps ?', 'Se référer au manuel. Le 20W-50 est courant sur de nombreux moteurs, mais certains modèles préconisent un autre grade.'],
    ],
  },
  agricole: {
    kicker: 'Agriculture & construction',
    title: 'Lubrifiants pour équipements agricoles et engins',
    lead: "Tracteurs, moissonneuses, pelles, chargeuses : l'hydraulique, le moteur et la transmission demandent chacun leur lubrifiant. Commencez par identifier le circuit concerné.",
    facts: [['HM 32 · 46 · 68', 'Huiles hydrauliques ISO VG'], ['Poussière & chaleur', 'Conditions sévères à anticiper'], ['Circuit par circuit', 'Moteur, hydraulique, transmission']],
    steps: [
      ['Identifiez le circuit', 'Moteur, circuit hydraulique, transmission ou pont : chaque circuit a son huile et sa norme.'],
      ['Hydraulique : choisissez le grade ISO VG', 'Le grade (32, 46, 68) correspond à la viscosité à 40 °C. Plus la température de fonctionnement est élevée, plus on monte en grade ; suivez la préconisation de l’engin.'],
      ['Contrôlez les homologations', 'Certains constructeurs exigent une spécification propre (hydraulique, transmission). Elle est indiquée dans le manuel.'],
      ['Soignez l’entretien', 'Poussière, humidité et fortes variations de température accélèrent le vieillissement : vérifiez les niveaux, remplacez les filtres et gardez les bidons fermés.'],
    ],
    faq: [
      ['Que signifie « HM » sur une huile hydraulique ?', 'HM désigne, dans la classification ISO, une huile hydraulique avec additifs anti-usure, adaptée aux circuits à pompes à engrenages, à palettes ou à pistons.'],
      ['Quel grade ISO VG choisir ?', 'Celui du constructeur. À titre de repère, les grades plus épais (68) conviennent aux températures de fonctionnement élevées, les plus fluides (32) aux conditions fraîches.'],
      ['Puis-je mélanger deux huiles hydrauliques ?', 'À éviter. Lors d’un changement, vidangez et rincez si nécessaire, et vérifiez la compatibilité entre les huiles.'],
    ],
  },
  nautisme: {
    kicker: 'Moteurs marins',
    title: 'Lubrifiants pour moteurs marins',
    lead: "Humidité, embruns, régimes soutenus : un moteur de bateau vit dans des conditions exigeantes. Choisissez l'huile selon la technologie de votre moteur hors-bord ou in-bord.",
    facts: [['2T marin', 'Hors-bord à deux temps'], ['Humidité & sel', 'Corrosion à surveiller'], ['Manuel moteur', 'La référence pour choisir']],
    steps: [
      ['Identifiez votre moteur', 'Hors-bord 2 temps, 4 temps ou in-bord : chaque technologie a ses besoins.'],
      ['Relevez la spécification', 'Le manuel du moteur donne le type d’huile et le dosage éventuel pour un mélange 2 temps.'],
      ['Protégez contre la corrosion', 'En milieu marin, l’humidité est constante : rincez, hivernez correctement et évitez les longues périodes sans utilisation.'],
      ['Entretenez régulièrement', 'Contrôlez les niveaux avant chaque sortie et respectez l’intervalle de vidange (en heures de fonctionnement).'],
    ],
    faq: [
      ['Peut-on utiliser une huile 2 temps moto dans un hors-bord ?', 'Non, sauf si le constructeur l’autorise : les moteurs marins ont des besoins spécifiques. Prenez une huile 2 temps marine.'],
      ['Comment hiverner un moteur ?', 'Suivez la procédure du constructeur : vidange, protection du circuit et stockage à l’abri. Un moteur qui reste longtemps avec une huile usagée se corrode plus vite.'],
      ['Quel dosage pour un mélange 2 temps ?', 'Le constructeur indique un pourcentage précis. Ne l’estimez pas à l’œil : mesurez l’huile et le carburant.'],
    ],
  },
  'boites-ponts': {
    kicker: 'Transmissions',
    title: 'Huiles pour boîtes de vitesses, ponts et différentiels',
    lead: "Boîte manuelle, pont, différentiel ou boîte automatique : la transmission demande une huile précise, qui résiste aux pressions et protège les engrenages.",
    facts: [['75W-80 → 85W-140', 'Grades de boîtes et ponts'], ['SAE 90 · SAE 140', 'Huiles de pont monogrades'], ['ATF D-II · D-III', 'Boîtes automatiques']],
    steps: [
      ['Repérez le composant', 'Boîte manuelle, pont, réducteur ou boîte automatique : l’huile n’est pas la même.'],
      ['Vérifiez la norme API GL', 'Les huiles de transmission sont classées API GL (GL-4, GL-5…). Certaines boîtes à synchroniseurs exigent du GL-4 : respectez la préconisation.'],
      ['Choisissez le grade SAE', 'Par exemple 75W-90, 80W-90 ou 85W-140. La valeur à chaud détermine la protection sous charge, celle à froid la facilité de circulation.'],
      ['Boîtes automatiques : suivez l’ATF préconisé', 'Les spécifications (Dexron, ATF D-II, D-III…) varient selon les boîtes. Ne mélangez pas sans vérifier.'],
    ],
    faq: [
      ['Quelle différence entre huile moteur et huile de transmission ?', 'Elles ne subissent pas les mêmes contraintes : l’huile de transmission est formulée pour protéger des engrenages soumis à de fortes pressions.'],
      ['GL-4 ou GL-5 ?', 'Le GL-5 supporte des pressions plus élevées, mais certaines boîtes à synchroniseurs demandent du GL-4. La règle : suivre le constructeur.'],
      ['Quand changer l’huile d’une boîte ou d’un pont ?', 'Selon le plan d’entretien du constructeur. Beaucoup de boîtes sont « graissées à vie » sur le papier, mais une vidange périodique prolonge leur durée de vie.'],
    ],
  },
  graisses: {
    kicker: 'Graissage',
    title: 'Graisses multi-usages et spécialisées',
    lead: "Roulements, paliers, articulations, rotules : la graisse doit rester en place et protéger. Le bon choix dépend de la charge, de la température et de l'eau.",
    facts: [['Calcium · Sodium', 'Types d’épaississant'], ['Extrême pression', 'Fortes charges'], ['NLGI', 'Grade de consistance']],
    steps: [
      ['Évaluez la charge', 'Pour des charges élevées ou des chocs, orientez-vous vers une graisse extrême pression (EP).'],
      ['Regardez l’eau et la température', 'Une graisse au calcium résiste bien à l’eau ; une graisse au sodium tolère mieux la chaleur mais supporte moins l’eau.'],
      ['Contrôlez la consistance (NLGI)', 'Le grade NLGI indique la fermeté de la graisse. Le grade 2 est le plus courant ; suivez la valeur indiquée pour votre application.'],
      ['Ne mélangez pas à la légère', 'Des épaississants différents peuvent être incompatibles. Nettoyez l’ancien graissage avant de changer de type.'],
    ],
    faq: [
      ['Calcium ou sodium : que choisir ?', 'Calcium si l’équipement est exposé à l’eau ou à l’humidité ; sodium pour des températures plus élevées, en milieu sec.'],
      ['Que veut dire « extrême pression » ?', 'La graisse contient des additifs qui protègent les surfaces soumises à de fortes charges ou à des chocs.'],
      ['À quelle fréquence graisser ?', 'Selon le plan d’entretien de l’équipement. En conditions sévères (poussière, eau, chaleur), graissez plus souvent.'],
    ],
  },
  adblue: {
    kicker: 'Systèmes SCR',
    title: 'AdBlue : solution d’échappement pour moteurs diesel',
    lead: "L'AdBlue est utilisé par les véhicules diesel équipés d'un système de réduction catalytique sélective (SCR) pour réduire les émissions d'oxydes d'azote. Il ne s'ajoute jamais au réservoir de carburant.",
    facts: [['ISO 22241', 'Norme de la solution'], ['Réservoir dédié', 'Jamais dans le gazole'], ['À l’abri de la chaleur', 'Pour bien le conserver']],
    steps: [
      ['Vérifiez que votre véhicule en utilise', 'Les véhicules SCR ont un réservoir distinct, souvent signalé par un bouchon bleu. Le manuel le confirme.'],
      ['Utilisez une solution conforme ISO 22241', 'La norme garantit la pureté de la solution : n’utilisez ni eau ni produit non conforme.'],
      ['Remplissez le bon réservoir', 'L’AdBlue se verse uniquement dans son réservoir, jamais dans celui du carburant.'],
      ['Conservez-le correctement', 'Gardez les bidons fermés, à l’abri du soleil et de la chaleur, pour préserver la qualité de la solution.'],
    ],
    faq: [
      ['L’AdBlue est-il un additif carburant ?', 'Non. C’est une solution distincte, injectée dans le système d’échappement, pas dans le moteur.'],
      ['Que faire si j’en verse dans le réservoir de gazole ?', 'Ne démarrez pas le moteur et contactez un garage : une intervention est nécessaire.'],
      ['L’AdBlue gèle-t-il ?', 'Oui, à basse température. Les systèmes SCR sont prévus pour cela, et la solution retrouve ses propriétés une fois dégelée.'],
    ],
  },
  refroidissement: {
    kicker: 'Circuit de refroidissement',
    title: 'Liquides de refroidissement (antigel)',
    lead: "Le liquide de refroidissement protège le moteur contre la surchauffe, le gel et la corrosion. Respectez le type prescrit par le constructeur, et évitez de mélanger les couleurs.",
    facts: [['Bleu · Jaune · Rose · Vert', 'Gamme MIDAN'], ['Prêt à l’emploi', 'Sans dilution'], ['Ne pas mélanger', 'Vérifier la compatibilité']],
    steps: [
      ['Consultez le manuel', 'Le constructeur précise le type de liquide ou la spécification à respecter. La couleur seule ne suffit pas à choisir.'],
      ['Contrôlez le niveau à froid', 'Moteur arrêté et froid, le niveau doit se situer entre les repères « mini » et « maxi » du vase d’expansion.'],
      ['Évitez les mélanges', 'Mélanger des liquides de technologies différentes peut réduire la protection. En cas de doute, vidangez le circuit.'],
      ['Remplacez à intervalle régulier', 'Le liquide s’use avec le temps : respectez la périodicité du plan d’entretien.'],
    ],
    faq: [
      ['Peut-on mélanger deux antigels de couleurs différentes ?', 'Mieux vaut l’éviter : la couleur ne garantit pas la compatibilité. Vérifiez la spécification ou vidangez le circuit.'],
      ['L’antigel sert-il aussi en été ?', 'Oui : il protège contre la corrosion et élève le point d’ébullition, ce qui limite le risque de surchauffe par forte chaleur.'],
      ['Faut-il ajouter de l’eau ?', 'Les produits prêts à l’emploi ne se diluent pas. Vérifiez l’étiquette avant tout ajout.'],
    ],
  },
};

// Guide « Choisir mon huile » : arbre de questions → recommandation (grades + page de gamme).
// Recommandation générale : le carnet d'entretien du véhicule reste la référence.
const WIZARD = {
  q: 'Pour quel véhicule ou équipement ?',
  opts: [
    { l: 'Voiture / utilitaire', ic: 'car', next: {
      q: 'Quelle est l’année de mise en circulation ?',
      opts: [
        { l: '2015 ou plus récent', next: { q: 'Quel est le kilométrage ?', opts: [
          { l: 'Moins de 150 000 km', res: { title: 'Huile moteur de viscosité fluide', grades: ['5W-30', '5W-40'], cat: 'automobile', note: 'Les moteurs récents sont conçus pour des huiles fluides à froid.' } },
          { l: '150 000 km ou plus', res: { title: 'Huile moteur polyvalente', grades: ['5W-40', '10W-40'], cat: 'automobile', note: 'Une viscosité un peu plus élevée peut convenir si le constructeur l’autorise.' } },
        ] } },
        { l: 'Entre 2005 et 2014', res: { title: 'Huile moteur polyvalente', grades: ['5W-40', '10W-40'], cat: 'automobile', note: 'Un bon compromis pour la plupart des moteurs de cette période.' } },
        { l: 'Avant 2005', res: { title: 'Huile moteur de viscosité plus élevée', grades: ['10W-40', '15W-40', '20W-50'], cat: 'automobile', note: 'Les moteurs plus anciens ou très sollicités acceptent souvent une viscosité plus élevée.' } },
      ] } },
    { l: 'Moto / scooter', ic: 'moto', next: {
      q: 'Quel type de moteur ?',
      opts: [
        { l: '2 temps', res: { title: 'Huile 2 temps', grades: ['2T'], cat: 'moto', note: 'Respectez le dosage indiqué par le constructeur.' } },
        { l: '4 temps', res: { title: 'Huile moteur 4 temps', grades: ['SAE 20W-50'], cat: 'moto', note: 'Vérifiez aussi la norme JASO exigée (compatibilité embrayage).' } },
      ] } },
    { l: 'Camion / bus', ic: 'truck', next: {
      q: 'Quel composant ?',
      opts: [
        { l: 'Moteur diesel', res: { title: 'Huile moteur poids lourds', grades: ['15W-40', '10W-40'], cat: 'poids-lourds', note: 'Vérifiez la norme ACEA « E » et l’homologation constructeur.' } },
        { l: 'Boîte de vitesses ou pont', res: { title: 'Huile de transmission', grades: ['75W-90', '80W-90', '85W-140'], cat: 'boites-ponts', note: 'Vérifiez le niveau API GL (GL-4 ou GL-5) demandé.' } },
        { l: 'AdBlue (système SCR)', res: { title: 'Solution AdBlue', grades: [], cat: 'adblue', note: 'Conforme à la norme ISO 22241. À verser uniquement dans le réservoir dédié.' } },
      ] } },
    { l: 'Tracteur / engin', ic: 'tractor', next: {
      q: 'Quel circuit ?',
      opts: [
        { l: 'Hydraulique', res: { title: 'Huile hydraulique HM', grades: ['ISO VG 46', 'ISO VG 32', 'ISO VG 68'], cat: 'agricole', note: 'Le grade dépend de la température de fonctionnement : suivez le manuel.' } },
        { l: 'Moteur', res: { title: 'Huile moteur diesel', grades: ['15W-40'], cat: 'poids-lourds', note: 'Vérifiez la spécification exigée par le constructeur de l’engin.' } },
        { l: 'Transmission / pont', res: { title: 'Huile de transmission', grades: ['80W-90', '85W-140', 'SAE 90'], cat: 'boites-ponts', note: 'Vérifiez le grade et la norme API GL prescrits.' } },
        { l: 'Roulements, articulations', res: { title: 'Graisse', grades: [], cat: 'graisses', note: 'Calcium pour l’eau, sodium pour la chaleur, extrême pression pour les fortes charges.' } },
      ] } },
    { l: 'Bateau', ic: 'boat', next: {
      q: 'Quelle motorisation ?',
      opts: [
        { l: 'Hors-bord 2 temps', res: { title: 'Huile 2 temps marine', grades: ['2T'], cat: 'nautisme', note: 'Respectez le dosage du constructeur.' } },
        { l: 'Autre (4 temps, in-bord)', res: { title: 'Conseil personnalisé', grades: [], cat: 'nautisme', note: 'Contactez-nous avec la référence de votre moteur : nous vous orienterons.' } },
      ] } },
    { l: 'Circuit de refroidissement', ic: 'thermo', res: { title: 'Liquide de refroidissement', grades: [], cat: 'refroidissement', note: 'Prêt à l’emploi. Respectez le type prescrit et évitez de mélanger les couleurs.' } },
  ],
};

// Visuel d'une gamme : photo plein format (<slug>-hero.webp) si elle existe, sinon visuel « liquide » généré (<slug>.webp)
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'public', 'img', 'universes');
const universeImage = slug => {
  const photo = fs.existsSync(path.join(DIR, slug + '-hero.webp'));
  return { src: `/static/img/universes/${slug}${photo ? '-hero' : ''}.webp`, photo };
};

module.exports = { UNIVERSES: U, WIZARD, universeImage };
