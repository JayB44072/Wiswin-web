// Contenu de la section Concept : on modifie les textes et les images ici, pas dans les composants.

export interface ConceptImageData {
  src: string // chemin depuis le dossier public/
  alt: string
}

export interface ConceptData {
  id: string
  title: string
  text: string
  layout: 'a' | 'b' | 'c' | 'd' // disposition des deux cadres (voir concept.css)
  images: [ConceptImageData, ConceptImageData]
}

const img = (name: string, alt: string): ConceptImageData => ({ src: `/images/concept/${name}.webp`, alt })

export const CONCEPTS: ConceptData[] = [
  {
    id: 'argent',
    title: 'L’argent',
    text: 'Un portefeuille, des mises, des gains. Ce que vous jouez compte, et ce que vous remportez aussi.',
    layout: 'a',
    images: [
      // public/images/concept/argent-01.webp — Pexels : gold coins dark luxury photography
      img('argent-01', 'Pièces dorées sur fond sombre'),
      // public/images/concept/argent-02.webp — Pexels : digital wallet smartphone close up
      img('argent-02', 'Portefeuille numérique sur un téléphone'),
    ],
  },
  {
    id: 'intelligence',
    title: 'L’intelligence',
    text: 'Logique, calcul, mémoire, stratégie. Chaque problème a une issue, à vous de la trouver.',
    layout: 'b',
    images: [
      // public/images/concept/intelligence-01.webp — Pexels : man solving chess puzzle thinking
      img('intelligence-01', 'Un homme réfléchit devant un échiquier'),
      // public/images/concept/intelligence-02.webp — Pexels : close up hands solving puzzle board
      img('intelligence-02', 'Des mains résolvent un casse-tête'),
    ],
  },
  {
    id: 'confrontation',
    title: 'La confrontation',
    text: 'Un adversaire, un plateau, aucune excuse. Le duel montre qui a vu le plus loin.',
    layout: 'c',
    images: [
      // public/images/concept/confrontation-01.webp — Pexels : two people playing chess competition
      img('confrontation-01', 'Deux personnes s’affrontent aux échecs'),
      // public/images/concept/confrontation-02.webp — Pexels : competitive gaming intense focus
      img('confrontation-02', 'Un joueur très concentré en compétition'),
    ],
  },
  {
    id: 'equipes',
    title: 'Les équipes',
    text: 'Formez votre équipe, préparez votre plan et affrontez les autres ensemble.',
    layout: 'd',
    images: [
      // public/images/concept/equipes-01.webp — Pexels : friends teamwork strategy meeting
      img('equipes-01', 'Des amis préparent une stratégie'),
      // public/images/concept/equipes-02.webp — Pexels : esports team celebrating victory
      img('equipes-02', 'Une équipe célèbre sa victoire'),
    ],
  },
  {
    id: 'communaute',
    title: 'La communauté',
    text: 'Rencontrez d’autres joueurs, échangez vos idées et faites vivre WISWIN.',
    layout: 'a',
    images: [
      // public/images/concept/communaute-01.webp — Pexels : diverse friends gathering smiling
      img('communaute-01', 'Un groupe d’amis souriants'),
      // public/images/concept/communaute-02.webp — Pexels : young people playing board games together
      img('communaute-02', 'Des jeunes jouent à un jeu de société'),
    ],
  },
  {
    id: 'creation',
    title: 'La création',
    text: 'Imaginez un défi, choisissez ses règles parmi les formats proposés et invitez qui vous voulez.',
    layout: 'b',
    images: [
      // public/images/concept/creation-01.webp — Pexels : person designing puzzle game notebook
      img('creation-01', 'Une personne dessine un jeu dans un carnet'),
      // public/images/concept/creation-02.webp — Pexels : creative person working laptop game design
      img('creation-02', 'Une créatrice travaille sur son ordinateur'),
    ],
  },
  {
    id: 'progression',
    title: 'La progression',
    text: 'XP, badges, classements : votre réputation se construit partie après partie.',
    layout: 'c',
    images: [
      // public/images/concept/progression-01.webp — Pexels : winner celebrating achievement trophy
      img('progression-01', 'Un vainqueur brandit un trophée'),
      // public/images/concept/progression-02.webp — Pexels : leaderboard competition award ceremony
      img('progression-02', 'Une remise de prix'),
    ],
  },
  {
    id: 'depassement',
    title: 'Le dépassement de soi',
    text: 'Votre vrai rival, c’est votre niveau d’hier. Allez voir ce qu’il y a au-dessus.',
    layout: 'd',
    images: [
      // public/images/concept/depassement-01.webp — Pexels : athlete climbing mountain determination
      img('depassement-01', 'Un grimpeur déterminé'),
      // public/images/concept/depassement-02.webp — Pexels : person standing mountain summit sunrise
      img('depassement-02', 'Une personne au sommet au lever du soleil'),
    ],
  },
]