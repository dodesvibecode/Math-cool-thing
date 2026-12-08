import { topics } from '../topics';
import { t } from './i18n';

/** French for every fixed English string the app shows. */
export const exact: Record<string, string> = {
  // Page
  'Math Problem Solver': 'Résolveur de problèmes de maths',
  'Type a math problem. You get every step explained, and a short lesson for any step you want to understand.':
    'Tape un problème de maths. Chaque étape est expliquée, avec une courte leçon pour toute étape que tu veux comprendre.',
  'Your problem': 'Ton problème',
  Solve: 'Résoudre',
  'Use ^ for powers (x^2) and / for fractions (x/2). Press Enter or the Solve button.':
    'Utilise ^ pour les puissances (x^2) et / pour les fractions (x/2). Appuie sur Entrée ou sur le bouton Résoudre.',
  Examples: 'Exemples',
  'What can I type?': 'Que puis-je taper?',
  'Separate two equations with a semicolon. Any line equation also shows its other forms.':
    "Sépare deux équations par un point-virgule. L'équation d'une droite s'affiche aussi sous ses autres formes.",
  Solution: 'Solution',
  'Learn this': 'Apprendre',
  'checked ✓': 'vérifié ✓',
  checked: 'vérifié',
  "I couldn't double-check this answer": "Je n'ai pas pu vérifier cette réponse",
  'Nothing to do: that is already as simple as it gets.': 'Rien à faire : c’est déjà sous sa forme la plus simple.',
  Method: 'Méthode',
  'Method: ': 'Méthode : ',
  Substitution: 'Substitution',
  Elimination: 'Élimination',
  'Free and open source. Works offline once loaded. Follows the ':
    'Gratuit et libre. Fonctionne hors ligne une fois chargé. Suit le ',
  'BC mathematics curriculum': 'programme de mathématiques de la C.-B.',
  'Source code': 'Code source',
  'Learn by grade': 'Apprendre par année',
  'Grade levels': 'Années scolaires',
  Basics: 'Bases',
  'BC course: ': 'Cours de la C.-B. : ',
  'Mathematics 9': 'Mathématiques 9',
  'Foundations of Mathematics and Pre-calculus 10': 'Fondements mathématiques et pré-calcul 10',
  'Pre-calculus 11': 'Pré-calcul 11',
  'Pre-calculus 12': 'Pré-calcul 12',
  'Coming next': 'Bientôt',
  '1 lesson →': '1 leçon →',
  'Lesson not found': 'Leçon introuvable',
  'Back to the solver': 'Retour au résolveur',
  '← Back to the solver': '← Retour au résolveur',
  'More lessons': 'Autres leçons',
  Previous: 'Précédente',
  Next: 'Suivante',
  'Builds on': "S'appuie sur",
  times: 'fois',

  // Planned topics
  'operations with fractions and decimals': 'opérations sur les fractions et les nombres décimaux',
  'radicals and rational exponents': 'radicaux et exposants rationnels',
  'quadratic functions and their graphs': 'fonctions du second degré et leurs graphiques',
  'solving quadratic equations': 'résolution d’équations du second degré',
  'rational expressions and equations': 'expressions et équations rationnelles',
  'absolute value and reciprocal functions': 'valeur absolue et fonctions inverses',
  'sine law and cosine law': 'loi des sinus et loi des cosinus',
  'transformations of functions': 'transformations de fonctions',
  'exponential functions': 'fonctions exponentielles',
  logarithms: 'logarithmes',
  'geometric sequences and series': 'suites et séries géométriques',
  'polynomial functions': 'fonctions polynomiales',
  'rational functions': 'fonctions rationnelles',
  'radians and the unit circle': 'radians et cercle trigonométrique',
  'trigonometric graphs, identities and equations': 'graphiques, identités et équations trigonométriques',

  // Widgets
  'Try a problem': 'Essaie un problème',
  'Try a problem: ': 'Essaie un problème : ',
  'Answer: ': 'Réponse : ',
  'Factor: ': 'Factoriser : ',
  'Factored: ': 'Forme factorisée : ',
  'checked by multiplying back': 'vérifié en redéveloppant',
  'Polynomial to factor': 'Polynôme à factoriser',
  Expression: 'Expression',
  Combine: 'Regrouper',
  'Simplified: ': 'Simplifié : ',
  'Type an expression, like 2x + 3x + 4.': 'Tape une expression, comme 2x + 3x + 4.',
  Equation: 'Équation',
  Operation: 'Opération',
  Number: 'Nombre',
  Add: 'Ajouter',
  Subtract: 'Soustraire',
  'Multiply by': 'Multiplier par',
  'Divide by': 'Diviser par',
  'on both sides': 'aux deux membres',
  'Set equation': "Choisir l'équation",
  'Do it to both sides': 'Le faire aux deux membres',
  'A balance scale, level': 'Une balance en équilibre',
  'Solved:': 'Résolu :',
  'Do the same thing to both sides to get x alone.': 'Fais la même chose aux deux membres pour isoler x.',
  'Type a one-letter equation, like 2x + 3 = 11.': 'Tape une équation à une lettre, comme 2x + 3 = 11.',
  'Type a number first.': "Tape d'abord un nombre.",
  "You can't divide by zero.": 'On ne peut pas diviser par zéro.',
  'Multiplying by 0 would wipe out the equation. Try another number.':
    "Multiplier par 0 effacerait l'équation. Essaie un autre nombre.",
  Inequality: 'Inéquation',
  'Number line': 'Droite numérique',
  'Test a number': 'Tester un nombre',
  Show: 'Afficher',
  'Solution:': 'Solution :',
  'Type a one-letter inequality, like 2x + 3 < 11.': 'Tape une inéquation à une lettre, comme 2x + 3 < 11.',
  'works ✓': 'fonctionne ✓',
  "doesn't work ✗": 'ne fonctionne pas ✗',
  'slope m': 'pente m',
  'intercept b': 'ordonnée b',
  and: 'et',
  'parallel, so no solution': 'parallèles, donc aucune solution',
  'the same line, so infinitely many solutions': 'la même droite, donc une infinité de solutions',
  'they cross at': 'elles se coupent en',
  'Slope-intercept: ': 'Pente-ordonnée : ',
  'Point-slope: ': 'Point-pente : ',
  'General: ': 'Générale : ',
  'Type numbers like 2, -1/2 or 0.5.': 'Tape des nombres comme 2, -1/2 ou 0.5.',
  'Given: ': 'Donnée : ',
  'Parallel through P: ': 'Parallèle passant par P : ',
  'Perpendicular through P: ': 'Perpendiculaire passant par P : ',
  'First bracket': 'Première parenthèse',
  'Second bracket': 'Deuxième parenthèse',
  'Add the pieces: ': 'Additionne les morceaux : ',
  'Type each side as a polynomial in x, like x + 2.': 'Tape chaque côté comme un polynôme en x, comme x + 2.',
  'Use the same letter in both brackets.': 'Utilise la même lettre dans les deux parenthèses.',
  'Angle A:': 'Angle A :',
  'Hypotenuse:': 'Hypoténuse :',
  'opposite / hypotenuse': 'opposé / hypoténuse',
  'adjacent / hypotenuse': 'adjacent / hypoténuse',
  'opposite / adjacent': 'opposé / adjacent',
  'Change the hypotenuse: the sides change, but the three ratios stay the same.':
    "Change l'hypoténuse : les côtés changent, mais les trois rapports restent les mêmes.",

  // Parsing and general errors
  'That kind of problem is not supported yet. I can handle linear algebra, simple polynomials, powers, functions, sequences and right triangles. Open "What can I type?" for examples.':
    "Ce type de problème n'est pas encore pris en charge. Je sais faire l'algèbre linéaire, les polynômes simples, les puissances, les fonctions, les suites et les triangles rectangles. Ouvre « Que puis-je taper? » pour des exemples.",
  'I can only read one =, <, >, <= or >= in a problem.': 'Je ne peux lire qu’un seul =, <, >, <= ou >= par problème.',
  'Something is missing on one side of the problem. Check it and try again.':
    'Il manque quelque chose d’un côté du problème. Vérifie et réessaie.',
  "I couldn't read that. Check for a missing number or bracket.":
    "Je n'ai pas pu lire ça. Vérifie s'il manque un nombre ou une parenthèse.",
  'Type a problem first, like 2x + 3 = 11.': "Tape d'abord un problème, comme 2x + 3 = 11.",
  'I can only solve a system of two equations.': 'Je ne résous que les systèmes de deux équations.',
  'A system needs two equations, like y = 2x + 1; y = -x + 4.': 'Un système a besoin de deux équations, comme y = 2x + 1; y = -x + 4.',
  'A system needs two equations.': 'Un système a besoin de deux équations.',
  "I can't work with that: dividing by zero isn't allowed.": 'Impossible : on ne peut pas diviser par zéro.',
  "I couldn't finish solving this one.": "Je n'ai pas réussi à terminer celui-ci.",
  "I couldn't finish solving this system.": "Je n'ai pas réussi à terminer ce système.",

  // Equations and expressions
  'Swap the sides': 'Échanger les membres',
  'Clear the fractions': 'Éliminer les fractions',
  'Collect the variable terms': 'Regrouper les termes avec la variable',
  'Move the plain numbers': 'Déplacer les nombres seuls',
  'Divide both sides': 'Diviser les deux membres',
  'Divide by a negative and flip the sign': 'Diviser par un négatif et inverser le signe',
  'Expand the brackets': 'Développer les parenthèses',
  'Combine like terms': 'Réduire les termes semblables',
  'The minus sign in front of the brackets flips the sign of every term inside':
    'Le signe moins devant les parenthèses change le signe de chaque terme à l’intérieur',
  'Add the plain numbers together': 'Additionner les nombres seuls',
  'Work out the arithmetic': 'Faire le calcul',
  'Simplify this side': 'Simplifier ce membre',

  // Lines
  'Move the x term': 'Déplacer le terme en x',
  'Find the slope': 'Trouver la pente',
  'Use the same slope': 'Garder la même pente',
  'Flip and negate the slope': 'Inverser la pente et changer son signe',
  'Use point-slope form': 'Utiliser la forme point-pente',
  'Solve for y': 'Isoler y',
  'Write it in general form': 'L’écrire sous forme générale',
  'vertical line': 'droite verticale',
  'Both points have the same x, so the line goes straight up and down (vertical) and has no slope':
    "Les deux points ont le même x : la droite est verticale et n'a pas de pente",
  'The slope is rise over run: the change in y divided by the change in x':
    'La pente est la variation de y divisée par la variation de x',
  'Parallel lines have the same slope': 'Des droites parallèles ont la même pente',
  'A vertical line is perpendicular to a horizontal one, so the slope is 0':
    'Une droite verticale est perpendiculaire à une horizontale, donc la pente est 0',
  'A horizontal line is perpendicular to a vertical one, which has no slope':
    "Une droite horizontale est perpendiculaire à une verticale, qui n'a pas de pente",
  'Perpendicular lines have slopes that are negative reciprocals':
    'Des droites perpendiculaires ont des pentes opposées et inverses',
  'Expand and get y by itself to see the slope and the y-intercept':
    "Développer et isoler y pour voir la pente et l'ordonnée à l'origine",
  'Move everything to one side and clear any fractions': 'Tout passer d’un côté et éliminer les fractions',
  'A line needs an equation, like y = 2x + 1.': 'Une droite a besoin d’une équation, comme y = 2x + 1.',
  'Lines use the letters x and y.': 'Les droites utilisent les lettres x et y.',
  'That does not describe a line. It needs an x or a y in it.': 'Ça ne décrit pas une droite. Il faut un x ou un y.',
  'I need two different points to draw a line.': 'Il me faut deux points différents pour tracer une droite.',
  'I need two points, like: line through (1, 2) and (3, 8).': 'Il me faut deux points, comme : line through (1, 2) and (3, 8).',
  'Say which point the line goes through, like: parallel to y = 2x + 1 through (4, 3).':
    'Dis par quel point passe la droite, comme : parallel to y = 2x + 1 through (4, 3).',

  // Systems
  Substitute: 'Substituer',
  'Multiply the equation': "Multiplier l'équation",
  'Add the equations': 'Additionner les équations',
  'Subtract the equations': 'Soustraire les équations',
  'These two equations describe the same line, so there are infinitely many solutions.':
    'Ces deux équations décrivent la même droite : il y a une infinité de solutions.',
  'These two lines are parallel, so they never cross: there is no solution.':
    'Ces deux droites sont parallèles, elles ne se coupent jamais : il n’y a aucune solution.',

  // Polynomials
  'Multiply the first two factors and combine like terms': 'Multiplier les deux premiers facteurs et réduire',
  'Multiply the monomial by each term in the bracket': 'Multiplier le monôme par chaque terme de la parenthèse',
  'Multiply each term in one bracket by each term in the other':
    "Multiplier chaque terme d'une parenthèse par chaque terme de l'autre",
  'Multiply out the powers and numbers to simplify': 'Calculer les puissances et les nombres pour simplifier',
  'Write the terms in order, highest power first': 'Ordonner les termes, du plus grand exposant au plus petit',
  'Add the like terms together': 'Additionner les termes semblables',
  'That is not a polynomial in one variable that I can expand.': "Ce n'est pas un polynôme à une variable que je sais développer.",
  'That is not a polynomial in one variable that I can factor.': "Ce n'est pas un polynôme à une variable que je sais factoriser.",
  'Zero has nothing to factor.': "Zéro n'a rien à factoriser.",
  'That is a single term, so there is nothing to factor.': "C'est un seul terme : il n'y a rien à factoriser.",
  'I can factor common factors and quadratics so far.': 'Pour l’instant, je factorise les facteurs communs et les trinômes du second degré.',
  "This can't be factored using whole numbers (it is prime).": 'Impossible à factoriser avec des nombres entiers (il est premier).',
  'Those numbers are too big for me to factor.': 'Ces nombres sont trop grands pour que je les factorise.',
  'Take out the common factor': 'Mettre en évidence le facteur commun',
  'Difference of squares': 'Différence de carrés',
  'Find two numbers': 'Trouver deux nombres',
  'Split the middle term': 'Décomposer le terme du milieu',
  'Factor each pair': 'Factoriser chaque paire',
  'Take out the common bracket': 'Mettre en évidence la parenthèse commune',
  'Type something to factor, like: factor x^2 + 5x + 6.': 'Tape quelque chose à factoriser, comme : factor x^2 + 5x + 6.',
  'I can only factor a polynomial in one variable, like x^2 + 5x + 6.':
    'Je ne factorise que les polynômes à une variable, comme x^2 + 5x + 6.',

  // Prime factors
  'Divide by a prime': 'Diviser par un nombre premier',
  'Write repeated primes as powers': 'Écrire les facteurs répétés sous forme de puissances',
  'Count how many times each prime appears and write it as a power':
    'Compter combien de fois chaque nombre premier apparaît et l’écrire comme une puissance',
  'Find the prime factors': 'Trouver les facteurs premiers',
  'Take the primes they share': 'Garder les facteurs premiers communs',
  'Take every prime at its highest power': 'Garder chaque facteur premier à sa plus grande puissance',
  'For each prime in both numbers, keep the smaller power': 'Pour chaque facteur premier commun, garder la plus petite puissance',
  'For each prime in either number, keep the larger power': 'Pour chaque facteur premier présent, garder la plus grande puissance',
  '1 has no prime factors.': "1 n'a pas de facteurs premiers.",
  'That number is too big for me. Try one below a trillion.': 'Ce nombre est trop grand pour moi. Essaie-en un plus petit que mille milliards.',
  'Use whole numbers bigger than zero.': 'Utilise des nombres entiers plus grands que zéro.',
  'Those numbers are too big for me. Try ones below a trillion.': 'Ces nombres sont trop grands pour moi. Essaie-en de plus petits que mille milliards.',
  'Try: prime factorization of 360, gcf of 12 and 18, or lcm of 12 and 18.':
    'Essaie : prime factorization of 360, gcf of 12 and 18 ou lcm of 12 and 18.',

  // Exponents
  'Power of a power': "Puissance d'une puissance",
  'Power of a product': "Puissance d'un produit",
  'Power of a quotient': "Puissance d'un quotient",
  'Product law': 'Loi du produit',
  'Quotient law': 'Loi du quotient',
  'Zero exponent': 'Exposant zéro',
  'Work out the power': 'Calculer la puissance',
  'Multiply the numbers': 'Multiplier les nombres',
  'Divide the numbers': 'Diviser les nombres',
  'Negative exponent': 'Exposant négatif',
  'Tidy up': 'Mettre au propre',
  'Write the result in its simplest form': 'Écrire le résultat sous sa forme la plus simple',
  'Raise every factor to the power: (ab)^n = a^n × b^n': 'Élever chaque facteur à la puissance : (ab)^n = a^n × b^n',
  'Raise the top and the bottom to the power: (a/b)^n = a^n/b^n':
    'Élever le numérateur et le dénominateur à la puissance : (a/b)^n = a^n/b^n',
  'A negative power flips the fraction: (a/b)^-n = (b/a)^n': 'Une puissance négative renverse la fraction : (a/b)^-n = (b/a)^n',
  'Anything (except 0) to the power 0 is 1': 'Tout nombre (sauf 0) à la puissance 0 vaut 1',
  'A negative exponent means "one over": a^-n = 1/a^n': 'Un exposant négatif veut dire « un sur » : a^-n = 1/a^n',
  'A negative exponent moves to the other side of the fraction bar and becomes positive: a^-n = 1/a^n':
    "Un exposant négatif passe de l'autre côté de la barre de fraction et devient positif : a^-n = 1/a^n",
  'That number is too big for me to write out.': 'Ce nombre est trop grand pour que je l’écrive.',
  'That is undefined (it divides by zero or is 0 to the power 0).': "Ce n'est pas défini (division par zéro ou 0 à la puissance 0).",
  'Try: x^3 * x^4, (2x)^3, x^5 / x^2 or 2^-3.': 'Essaie : x^3 * x^4, (2x)^3, x^5 / x^2 ou 2^-3.',

  // Functions
  'Substitute the input': "Substituer la valeur d'entrée",
  'Follow the order of operations': 'Respecter la priorité des opérations',
  'List the inputs (domain)': 'Lister les entrées (domaine)',
  'List the outputs (range)': 'Lister les sorties (image)',
  'Check each input': 'Vérifier chaque entrée',
  'The domain is the set of all first numbers (x-values)': 'Le domaine est l’ensemble des premiers nombres (valeurs de x)',
  'The range is the set of all second numbers (y-values)': 'L’image est l’ensemble des deuxièmes nombres (valeurs de y)',
  'A relation is a function when every input goes to exactly one output':
    'Une relation est une fonction quand chaque entrée donne exactement une sortie',
  'yes: every input has exactly one output': 'oui : chaque entrée a exactement une sortie',
  'Yes, this is a function.': "Oui, c'est une fonction.",
  'No, this is not a function.': "Non, ce n'est pas une fonction.",
  'Ask for a value too, like f(x) = 2x + 3; f(4).': 'Demande aussi une valeur, comme f(x) = 2x + 3; f(4).',
  'Use a number inside the brackets, like f(4), f(-2) or f(1/2).': 'Mets un nombre entre parenthèses, comme f(4), f(-2) ou f(1/2).',
  'Try: f(x) = 2x + 3; f(4), or {(1,2),(2,3),(3,5)} to test a relation.':
    'Essaie : f(x) = 2x + 3; f(4), ou {(1,2),(2,3),(3,5)} pour tester une relation.',

  // Sequences
  'Find the common difference': 'Trouver la raison',
  'Write the general term': 'Écrire le terme général',
  'Find the next terms': 'Trouver les termes suivants',
  'Subtract each term from the next one; an arithmetic sequence gives the same answer every time':
    'Soustraire chaque terme du suivant; une suite arithmétique donne toujours le même résultat',
  'Every term is the first term plus (n - 1) copies of the common difference: t_n = a + (n - 1)d':
    'Chaque terme est le premier terme plus (n - 1) fois la raison : t_n = a + (n - 1)d',
  'Average the first and last term, then multiply by how many terms there are: S_n = n/2 (2a + (n - 1)d)':
    'Faire la moyenne du premier et du dernier terme, puis multiplier par le nombre de termes : S_n = n/2 (2a + (n - 1)d)',
  'The differences are not all equal, so this is not an arithmetic sequence.':
    "Les différences ne sont pas toutes égales : ce n'est pas une suite arithmétique.",
  'Ask for a term or a sum like "term 20" or "sum 10".': 'Demande un terme ou une somme, comme « term 20 » ou « sum 10 ».',
  'Use plain numbers for a and d.': 'Utilise des nombres simples pour a et d.',
  'Use plain numbers separated by commas.': 'Utilise des nombres simples séparés par des virgules.',
  'Give at least three terms so I can check for a common difference.':
    'Donne au moins trois termes pour que je vérifie la raison.',
  'Type the terms, like arithmetic sequence 3, 7, 11, 15, or the rule, like a = 3, d = 4; term 20.':
    'Tape les termes, comme arithmetic sequence 3, 7, 11, 15, ou la règle, comme a = 3, d = 4; term 20.',
  'Try: arithmetic sequence 3, 7, 11, 15; term 20.': 'Essaie : arithmetic sequence 3, 7, 11, 15; term 20.',

  // Trigonometry
  'Use the special triangle': 'Utiliser le triangle remarquable',
  'Use a calculator in degree mode': 'Utiliser la calculatrice en mode degrés',
  'Find the other acute angle': "Trouver l'autre angle aigu",
  'Use the Pythagorean theorem': 'Utiliser le théorème de Pythagore',
  'Find the angle with an inverse ratio': "Trouver l'angle avec un rapport inverse",
  'Write the three ratios': 'Écrire les trois rapports',
  'The angles of a triangle add to 180° and one is 90°, so the two acute angles add to 90°':
    "Les angles d'un triangle totalisent 180° et l'un vaut 90°, donc les deux angles aigus totalisent 90°",
  'The two acute angles add to 90°': 'Les deux angles aigus totalisent 90°',
  'In a right triangle, leg² + leg² = hypotenuse²': 'Dans un triangle rectangle, cathète² + cathète² = hypoténuse²',
  'In a right triangle, leg² + leg² = hypotenuse², so the missing leg² = hypotenuse² - leg²':
    'Dans un triangle rectangle, cathète² + cathète² = hypoténuse², donc la cathète manquante² = hypoténuse² - cathète²',
  'SOH-CAH-TOA: sine is opposite/hypotenuse, cosine is adjacent/hypotenuse, tangent is opposite/adjacent':
    'SOH-CAH-TOA : le sinus est opposé/hypoténuse, le cosinus adjacent/hypoténuse, la tangente opposé/adjacent',
  'A is the angle opposite the "opposite" side; B is the other acute angle. Lengths are rounded to 2 decimals.':
    "A est l'angle en face du côté « opposé »; B est l'autre angle aigu. Les longueurs sont arrondies à 2 décimales.",
  'These ratios are for acute angles in a right triangle: use 0° to 90°.':
    "Ces rapports valent pour les angles aigus d'un triangle rectangle : utilise 0° à 90°.",
  'tan 90° is undefined: the adjacent side shrinks to zero, so you would divide by zero.':
    "tan 90° n'est pas définie : le côté adjacent devient nul, on diviserait donc par zéro.",
  'The angle must be between 0° and 90° in a right triangle.': "L'angle doit être entre 0° et 90° dans un triangle rectangle.",
  'With an angle, give exactly one side: opposite, adjacent or hypotenuse.':
    'Avec un angle, donne exactement un côté : opposite, adjacent ou hypotenuse.',
  'Give two sides, or one side and an angle, like right triangle opposite 3 adjacent 4.':
    'Donne deux côtés, ou un côté et un angle, comme right triangle opposite 3 adjacent 4.',
  'The hypotenuse is the longest side, so it must be bigger than the other side.':
    "L'hypoténuse est le plus long côté : elle doit être plus grande que l'autre côté.",
  'I only understand opposite, adjacent, hypotenuse and angle, each followed by a number.':
    'Je ne comprends que opposite, adjacent, hypotenuse et angle, chacun suivi d’un nombre.',
  'Sides and angles must be bigger than zero.': 'Les côtés et les angles doivent être plus grands que zéro.',
  'Try: right triangle opposite 3 adjacent 4, or sin 30.': 'Essaie : right triangle opposite 3 adjacent 4, ou sin 30.',
};

/** Words that may sit inside math lines (like `opposite 3, adjacent 4` or `(1, 2) and (3, 8)`). */
const VOCAB: Record<string, string> = {
  and: 'et', opposite: 'opposé', adjacent: 'adjacent', hypotenuse: 'hypoténuse', opp: 'opp', adj: 'adj', hyp: 'hyp', point: 'point',
};
const ORD: Record<string, string> = { first: 'première', second: 'deuxième' };
const RATIO: Record<string, string> = { sine: 'le sinus', cosine: 'le cosinus', tangent: 'la tangente' };

/** Line messages are built from these pieces, in any combination. */
const LINE_PIECES: [string, string][] = [
  ['That point is already on the given line, so the parallel line is the line itself. ', 'Ce point est déjà sur la droite donnée : la parallèle est donc la droite elle-même. '],
  ['This is a vertical line: its slope is undefined, so it has no slope-intercept form. ', "C'est une droite verticale : sa pente n'est pas définie, donc elle n'a pas de forme pente-ordonnée. "],
  ['A vertical line. Its slope is undefined and it crosses the x-axis at ', "Une droite verticale. Sa pente n'est pas définie et elle coupe l'axe des x en "],
  [' (it never crosses the x-axis)', " (elle ne coupe jamais l'axe des x)"],
  ['Slope: ', 'Pente : '],
  [', y-intercept: ', ", ordonnée à l'origine : "],
  [', x-intercept: ', ", abscisse à l'origine : "],
  ['Point-slope form: ', 'Forme point-pente : '],
  ['General form: ', 'Forme générale : '],
];

/** French for strings with numbers or math inside them; `t` translates any captured English too.
 * A function may return null to let later patterns try. */
export const patterns: [RegExp, string | ((m: RegExpMatchArray) => string | null)][] = [
  // Page
  [/^Grade (\d+)$/, '$1e année'],
  [/^Try (.+): $/, (m) => `Exemples (${t(m[1])}) : `],
  [/^(\d+) lessons →$/, '$1 leçons →'],
  [/^Nothing is built for (.+) yet\. Here is what is planned:$/, (m) => `Rien n'est encore prêt pour la ${t(m[1])}. Voici ce qui est prévu :`],
  [/^Result: (.+)$/, 'Résultat : $1'],
  [/^Right triangle with angle A of (.+) degrees, hypotenuse (.+), opposite (.+) and adjacent (.+)$/, 'Triangle rectangle avec un angle A de $1 degrés, hypoténuse $2, opposé $3 et adjacent $4'],

  // Equations, inequalities, expressions
  [/^Add (.+) to both sides$/, 'Ajouter $1 aux deux membres'],
  [/^Subtract (.+) from both sides$/, 'Soustraire $1 des deux membres'],
  [/^Divide both sides by (.+)\. Dividing by a negative number flips the inequality sign$/, "Diviser les deux membres par $1. Diviser par un nombre négatif inverse le sens de l'inégalité"],
  [/^Divide both sides by (.+)$/, 'Diviser les deux membres par $1'],
  [/^Multiply both sides by (.+) to clear the fractions$/, 'Multiplier les deux membres par $1 pour éliminer les fractions'],
  [/^Swap the sides so the (\w) is on the left$/, 'Échanger les membres pour que $1 soit à gauche'],
  [/^The (\w) terms cancel out and what is left is always true \((.+)\), so every number works as a solution\.$/, "Les termes en $1 s'annulent et il reste un énoncé toujours vrai ($2) : tous les nombres sont des solutions."],
  [/^The (\w) terms cancel out and what is left is false \((.+)\), so there is no solution\.$/, "Les termes en $1 s'annulent et il reste un énoncé faux ($2) : il n'y a aucune solution."],
  [/^This equation has two letters \((\w) and (\w)\), so it has many solutions\. Try graphing it as a line, or add a second equation to solve a system\.$/, "Cette équation a deux lettres ($1 et $2) : elle a une infinité de solutions. Trace-la comme une droite, ou ajoute une deuxième équation pour résoudre un système."],
  [/^This inequality has two letters \((\w) and (\w)\), so it has many solutions\. I can only solve one letter at a time here\.$/, "Cette inéquation a deux lettres ($1 et $2) : elle a une infinité de solutions. Ici, je ne résous qu'une lettre à la fois."],
  [/^Multiply (.+) by each term inside the brackets$/, 'Multiplier $1 par chaque terme entre parenthèses'],
  [/^Add the (\w) terms together and add the plain numbers together$/, 'Additionner les termes en $1 entre eux, puis les nombres seuls entre eux'],
  [/^Add the (\w) terms together$/, 'Additionner les termes en $1'],
  [/^Write the (\w) term first, then the number$/, "Écrire d'abord le terme en $1, puis le nombre"],

  // Lines
  [/^(That point is already|This is a vertical line|A vertical line\.|Slope: |Point-slope form: )/, (m) => LINE_PIECES.reduce((s, [en, fr]) => s.split(en).join(fr), m.input!)],
  [/^Write y - y1 = m\(x - x1\) with the slope and the point (.+)$/, 'Écrire y - y1 = m(x - x1) avec la pente et le point $1'],
  [/^I couldn't read the point (.+)\. Write it like \(2, 5\)\.$/, "Je n'ai pas pu lire le point $1. Écris-le comme (2, 5)."],
  [/^Each equation needs to be a line in x and y\. (.+)$/, (m) => `Chaque équation doit être une droite en x et y. ${t(m[1])}`],

  // Systems
  [/^The (first|second) equation says y = (.+), so replace y with that in the (first|second) equation$/, (m) => `La ${ORD[m[1]]} équation dit que y = ${m[2]} : remplacer y par cette expression dans la ${ORD[m[3]]} équation`],
  [/^Put (\w) = (.+) back into (.+) to find (\w)$/, 'Remplacer $1 par $2 dans $3 pour trouver $4'],
  [/^Find ([a-z])$/, 'Trouver $1'],
  [/^Multiply both sides of the (first|second) equation by (.+) so the (\w) terms are the same size$/, (m) => `Multiplier les deux membres de la ${ORD[m[1]]} équation par ${m[2]} pour que les termes en ${m[3]} aient la même grandeur`],
  [/^The (\w) terms are opposites, so adding the equations cancels \1$/, 'Les termes en $1 sont opposés : additionner les équations élimine $1'],
  [/^The (\w) terms are the same, so subtracting the second equation from the first cancels \1$/, 'Les termes en $1 sont identiques : soustraire la deuxième équation de la première élimine $1'],

  // Polynomials
  [/^Every term has (.+) in common, so take it out front$/, (m) => `Tous les termes ont ${m[1].replace('the number', 'le nombre').replace('a minus sign', 'un signe moins').split(' and ').join(' et ')} en commun : le mettre en évidence`],
  [/^(.+) and (.+) are both perfect squares, so a² - b² = \(a - b\)\(a \+ b\)$/, '$1 et $2 sont deux carrés parfaits : a² - b² = (a - b)(a + b)'],
  [/^Find two numbers that multiply to (a·c = )?(.+) and add to (b = )?(.+): (.+) and (.+)$/, 'Trouver deux nombres dont le produit est $1$2 et la somme $3$4 : $5 et $6'],
  [/^Write (-?\d+) as a product of primes$/, 'Écrire $1 comme un produit de nombres premiers'],
  [/^Write (.+) as (.+) \+ (.+)$/, 'Écrire $1 comme $2 + $3'],
  [/^Take the common factor out of the first two terms and out of the last two terms: both leave (.+)$/, 'Mettre en évidence le facteur commun des deux premiers termes, puis des deux derniers : il reste $1 dans les deux cas'],
  [/^Both parts contain (.+), so take it out front$/, 'Les deux parties contiennent $1 : la mettre en évidence'],
  [/^I can expand a bracket up to the (\d+)th power\.$/, "Je peux développer une parenthèse jusqu'à la puissance $1."],

  // Prime factors
  [/^The smallest prime that divides (\d+) is (\d+)$/, 'Le plus petit nombre premier qui divise $1 est $2'],
  [/^(\d+) is prime: nothing divides it except 1 and itself\.$/, '$1 est premier : seuls 1 et lui-même le divisent.'],

  // Exponents
  [/^Multiply the exponents: \(a\^m\)\^n = a\^\(m×n\), so (.+)$/, 'Multiplier les exposants : (a^m)^n = a^(m×n), donc $1'],
  [/^Same base, so add the exponents: a\^m × a\^n = a\^\(m\+n\), so (.+)$/, 'Même base, donc additionner les exposants : a^m × a^n = a^(m+n), donc $1'],
  [/^Same base, so subtract the exponents: a\^m \/ a\^n = a\^\(m-n\), so (.+)$/, 'Même base, donc soustraire les exposants : a^m / a^n = a^(m-n), donc $1'],
  [/^(.+) means (.+) multiplied by itself (.+) times$/, '$1 signifie $2 multiplié par lui-même $3 fois'],

  // Functions
  [/^Replace every (\w) with (.+)$/, 'Remplacer chaque $1 par $2'],
  [/^(.+) is undefined: the rule divides by zero or can't be worked out at (.+)\.$/, "$1 n'est pas définie : la règle divise par zéro ou ne peut pas être calculée en $2."],
  [/^Domain (.+), range (.+)\.$/, 'Domaine $1, image $2.'],
  [/^no: (.+)$/, (m) => `non : ${m[1].split(' goes to ').join(' donne ').split(' and ').join(' et ')}`],
  [/^Use the same letter as the function: (.+), not (.+)\.$/, 'Utilise la même lettre que la fonction : $1, pas $2.'],
  [/^Write each value like (.+), using the function's letter (\w)\.$/, 'Écris chaque valeur comme $1, avec la lettre de la fonction, $2.'],
  [/^I couldn't read (.+) as a number\.$/, "Je n'ai pas pu lire $1 comme un nombre."],
  [/^I couldn't read the point (.+)\.$/, "Je n'ai pas pu lire le point $1."],

  // Sequences
  [/^Find term (\d+)$/, 'Trouver le terme $1'],
  [/^Put n = (\d+) into the general term$/, 'Remplacer n par $1 dans le terme général'],
  [/^Add the first (\d+) terms$/, 'Additionner les $1 premiers termes'],
  [/^Keep adding the common difference (.+)$/, 'Continuer à ajouter la raison $1'],
  [/^Pick a term number from 1 to (\d+)\.$/, 'Choisis un numéro de terme de 1 à $1.'],

  // Trigonometry
  [/^(\d+)° comes from a special triangle \((.+)\), so (sin|cos|tan) (\d+)° has an exact value$/, '$1° vient d’un triangle remarquable ($2) : $3 $4° a une valeur exacte'],
  [/^Make sure the calculator is in degrees, then enter (.+)$/, 'Mettre la calculatrice en mode degrés, puis entrer $1'],
  [/^Use (sine|cosine|tangent) to find a side$/, (m) => `Utiliser ${RATIO[m[1]]} pour trouver un côté`],
  [/^(SOH|CAH|TOA): (sin|cos|tan) A = (.+)$/, (m) => `${m[1]} : ${m[2]} A = ${t(m[3])}`],
  [/^(sin|cos|tan) A = (.+), so undo it with \1⁻¹ \(calculator in degree mode\)$/, (m) => `${m[1]} A = ${t(m[2])}, donc on l'annule avec ${m[1]}⁻¹ (calculatrice en mode degrés)`],
  [/^You gave (\w+) twice\.$/, 'Tu as donné $1 deux fois.'],

  // Math lines whose only words are in VOCAB: swap the words, keep the math.
  [/[a-zA-Z]{3,}/, (m) => {
    const s = m.input!;
    const words = s.replace(/\b(sin|cos|tan)\b/g, '').match(/[a-zA-Z]{3,}/g) ?? [];
    return words.every((w) => w in VOCAB) ? s.replace(/[a-zA-Z]{3,}/g, (w) => VOCAB[w] ?? w) : null;
  }],
];

/** Topic and lesson text, keyed by id so the long English paragraphs are written only once. */
const TOPICS: Record<string, [title: string, bcContent: string[]]> = {
  expressions: ['Expressions', ['opérations sur les polynômes (jusqu’au degré 2)', 'distributivité et réduction des termes semblables']],
  'linear-equations': ['Équations linéaires', ['les équations linéaires et leurs solutions', 'résoudre en gardant les deux membres en équilibre']],
  inequalities: ['Inéquations', ['résoudre des inéquations linéaires à une variable', 'représenter les solutions sur une droite numérique']],
  lines: ['Fonctions linéaires', ['pente et taux de variation', 'graphiques et équations de relations linéaires', 'droites parallèles et perpendiculaires']],
  systems: ['Systèmes d’équations', ['résoudre des systèmes d’équations linéaires à deux variables', 'méthodes graphique, de substitution et d’élimination']],
  'multiplying-polynomials': ['Multiplier des polynômes', ['multiplication de polynômes', 'développer des produits de binômes']],
  'factoring-polynomials': ['Factoriser des polynômes', ['factorisation de polynômes', 'facteurs communs, trinômes et différences de carrés']],
  'prime-factorization': ['Facteurs premiers, PGCD et PPCM', ['décomposition en facteurs premiers', 'plus grand commun diviseur et plus petit commun multiple']],
  powers: ['Puissances et lois des exposants', ['puissances à exposants entiers', 'lois des exposants, exposants nuls et négatifs']],
  functions: ['Fonctions et relations', ['notation fonctionnelle et évaluation de fonctions', 'domaine, image et test de la fonction']],
  'arithmetic-sequences': ['Suites arithmétiques', ['suites arithmétiques : raison et terme général', 'sommes de séries arithmétiques']],
  'trig-ratios': ['Rapports trigonométriques', ['sinus, cosinus et tangente dans le triangle rectangle', 'résoudre des triangles rectangles']],
};

const LESSONS: Record<string, [title: string, explanation: string]> = {
  'expressions-tiles': ['Simplifier des expressions', 'Une expression est un ensemble de termes, comme 2x + 3x + 4. Les termes qui ont la même lettre sont des « termes semblables » et on peut les additionner : 2x + 3x donne 5x, comme 2 pommes + 3 pommes donnent 5 pommes. Un nombre devant des parenthèses multiplie tout ce qu’elles contiennent : 3(x - 2) veut dire 3x - 6. Regroupe les tuiles pour les combiner.'],
  'balance-scale': ['Résoudre des équations avec une balance', 'Une équation est une balance : les deux membres pèsent la même chose. Pour trouver x, isole-le d’un côté, mais tout ce que tu fais à un membre, fais-le aussi à l’autre pour que la balance reste en équilibre. Dans 2x + 3 = 11, enlève 3 des deux membres pour obtenir 2x = 8, puis divise les deux membres par 2 pour obtenir x = 4. Essaie : choisis une opération et regarde la balance.'],
  'number-line': ['Les inéquations sur la droite numérique', 'Une inéquation comme x < 4 a beaucoup de solutions : tous les nombres à gauche de 4. Un cercle vide veut dire que 4 n’est pas inclus, et un cercle plein (pour ≤ ou ≥) veut dire qu’il l’est. On la résout comme une équation, avec un piège : quand on multiplie ou divise les deux membres par un nombre négatif, le sens de l’inégalité change. -2x > 6 devient x < -3. Fais glisser un point sur la droite pour voir quels nombres fonctionnent.'],
  'slope-slider': ['Pente et ordonnée à l’origine', 'Dans y = mx + b, m est la pente (l’inclinaison de la droite, la variation verticale sur la variation horizontale) et b est l’endroit où la droite coupe l’axe des y. Un plus grand m rend la droite plus raide, un m négatif la fait descendre, et changer b la fait glisser vers le haut ou le bas. Déplace les curseurs et regarde la droite et son équation changer ensemble.'],
  'line-forms': ['Trois façons d’écrire une droite', 'Une même droite peut s’écrire de trois façons. La forme pente-ordonnée, y = mx + b, montre la pente et l’endroit où la droite coupe l’axe des y. La forme point-pente, y - y1 = m(x - x1), est la plus rapide quand on connaît la pente et un point. La forme générale, Ax + By + C = 0, met tout d’un côté avec des coefficients entiers. Tape une pente et un point et regarde les trois formes apparaître.'],
  'parallel-perpendicular': ['Droites parallèles et perpendiculaires', 'Des droites parallèles ont la même pente : elles ne se rencontrent jamais. Des droites perpendiculaires se coupent à angle droit et leurs pentes sont opposées et inverses : si l’une a une pente de 2/3, l’autre a une pente de -3/2 (une droite horizontale est perpendiculaire à une verticale). Pour trouver la droite qui passe par un point P, prends la pente de la droite donnée, puis utilise la forme point-pente en P. Déplace le point et les curseurs pour voir les deux droites suivre.'],
  'two-lines': ['Où deux droites se coupent', 'Un système de deux équations cherche le point qui est sur les deux droites. Trace les deux droites et cherche où elles se coupent : ce point (x, y) est la réponse. Si les droites sont parallèles, elles ne se coupent jamais, donc il n’y a aucune solution; si c’est la même droite, il y en a une infinité. Déplace les droites et regarde le point d’intersection bouger.'],
  elimination: ['Résoudre par élimination', 'L’élimination fait disparaître une variable en additionnant ou en soustrayant les deux équations. D’abord, multiplie une équation ou les deux pour que x (ou y) ait des coefficients égaux, puis additionne ou soustrais pour annuler cette variable. Il reste une équation à une inconnue : résous-la, puis remplace la réponse dans l’une des équations de départ pour trouver l’autre variable. On obtient le même point d’intersection que sur le graphique.'],
  'multiplying-polynomials': ['Multiplier des polynômes', 'Pour multiplier deux parenthèses, multiplie chaque terme de la première par chaque terme de la deuxième, puis additionne les termes semblables. Pour (x + 2)(x + 3), on obtient x·x + x·3 + 2·x + 2·3 = x² + 5x + 6. Un modèle d’aire montre pourquoi : dessine un rectangle de côtés x + 2 et x + 3, découpe-le en quatre petits rectangles, et l’aire totale est la réponse. Change les nombres et regarde les quatre morceaux changer.'],
  'factor-common': ['Mettre un facteur commun en évidence', 'Factoriser, c’est multiplier à l’envers. Cherche d’abord ce que tous les termes ont en commun : dans 6x² + 9x, les deux termes ont un 3 et un x, donc 6x² + 9x = 3x(2x + 3). Fais toujours ça en premier, ça simplifie le reste. Si le premier terme est négatif, mets aussi un signe moins en évidence. Tape un polynôme et regarde chaque étape.'],
  'factor-trinomials': ['Factoriser des trinômes', 'Pour x² + bx + c, cherche deux nombres dont le produit est c et la somme est b. Pour x² + 5x + 6, ce sont 2 et 3, donc on obtient (x + 2)(x + 3). Quand le premier terme a un nombre devant, comme 2x² + 7x + 3, calcule d’abord a·c = 6, trouve la paire dont la somme est 7 (1 et 6), décompose le terme du milieu et factorise par groupement. Vérifie toujours en redéveloppant.'],
  'difference-of-squares': ['Différence de carrés', 'Quand on soustrait un carré parfait d’un autre, la factorisation est immédiate : a² - b² = (a - b)(a + b). Donc x² - 9 = (x - 3)(x + 3) et 4x² - 25 = (2x - 5)(2x + 5). Ça marche parce que les termes du milieu s’annulent quand on redéveloppe. Une somme de carrés comme x² + 9 ne se factorise pas de cette façon.'],
  'prime-factorization': ['Facteurs premiers, PGCD et PPCM', 'Un nombre premier a exactement deux diviseurs : 1 et lui-même (2, 3, 5, 7, 11...). Tout nombre entier plus grand que 1 se décompose en facteurs premiers d’une seule façon : 360 = 2 × 2 × 2 × 3 × 3 × 5 = 2³ × 3² × 5. Pour y arriver, divise toujours par le plus petit nombre premier possible. Les facteurs premiers facilitent deux autres tâches. Le plus grand commun diviseur (PGCD) de deux nombres prend les facteurs premiers communs, chacun à sa plus petite puissance. Le plus petit commun multiple (PPCM) prend tous les facteurs premiers présents, chacun à sa plus grande puissance. Essaie quelques nombres ci-dessous (tape-les en anglais : gcf of 12 and 18, lcm of 4 and 6).'],
  'exponent-laws': ['Lois des exposants', 'Un exposant indique combien de fois on multiplie un nombre par lui-même : x³ = x × x × x. Pour multiplier des puissances de même base, additionne les exposants : x³ × x⁴ = x⁷, car on multiplie sept x. Pour diviser, soustrais : x⁵ ÷ x² = x³. Une puissance d’une puissance multiplie les exposants : (x²)³ = x⁶. Une puissance d’un produit s’applique à chaque facteur : (2x)³ = 2³x³ = 8x³. Essaie les tiens ci-dessous; chaque étape nomme la loi utilisée.'],
  'zero-negative-exponents': ['Exposants nuls et négatifs', 'Tout nombre sauf 0 à la puissance 0 vaut 1 : x⁰ = 1. La loi du quotient montre pourquoi : x³ ÷ x³ = x⁰, et tout nombre divisé par lui-même vaut 1. Un exposant négatif veut dire « un sur » : x⁻² = 1/x², et 2⁻³ = 1/2³ = 1/8. Un exposant négatif ne rend pas la réponse négative. Il fait passer la puissance de l’autre côté de la barre de fraction.'],
  'functions-relations': ['Relations, domaine et image', 'Une relation est un ensemble de couples (x, y), comme {(1, 2), (2, 3), (3, 5)}. Le domaine est l’ensemble des entrées (les valeurs de x) et l’image est l’ensemble des sorties (les valeurs de y). Une relation est une fonction quand chaque entrée a exactement une sortie. {(1, 2), (2, 2)} est une fonction (deux entrées peuvent partager une sortie), mais {(1, 2), (1, 4)} n’en est pas une, car l’entrée 1 donne deux sorties différentes. Sur un graphique, c’est le test de la droite verticale : une droite verticale ne doit jamais toucher le graphique deux fois.'],
  'function-notation': ['Notation fonctionnelle', 'f(x) = 2x + 3 est une règle, et f(4) veut dire « applique la règle à l’entrée 4 ». Remplace chaque x par 4 : f(4) = 2(4) + 3 = 11. La notation f(x) se lit « f de x »; elle ne veut pas dire f fois x. N’importe quelle lettre convient : g(t) ou h(n). Mets les entrées négatives entre parenthèses pour garder les bons signes : f(-2) = 2(-2) + 3 = -1.'],
  'arithmetic-sequences': ['Suites arithmétiques', 'Une suite arithmétique monte (ou descend) du même montant à chaque étape, comme 3, 7, 11, 15. Ce montant est la raison d, qu’on trouve en soustrayant un terme du terme suivant. Avec le premier terme a, le terme général est t_n = a + (n - 1)d; pour 3, 7, 11, c’est t_n = 3 + (n - 1)(4) = 4n - 1. Pour additionner les n premiers termes, utilise S_n = n/2 (2a + (n - 1)d). Si les différences ne sont pas toutes égales, la suite n’est pas arithmétique.'],
  'right-triangle-ratios': ['Sinus, cosinus et tangente', 'Dans un triangle rectangle, choisis un angle aigu A. Le côté en face est l’opposé, le côté qui le touche (pas le plus long) est l’adjacent, et le plus long côté est l’hypoténuse. Les trois rapports trigonométriques comparent les côtés : sin A = opposé / hypoténuse, cos A = adjacent / hypoténuse, tan A = opposé / adjacent. Retiens-le avec SOH-CAH-TOA. Le rapport dépend seulement de l’angle, pas de la taille du triangle : sin 30° vaut toujours 1/2. Déplace l’angle et regarde les rapports.'],
  'solve-right-triangles': ['Résoudre des triangles rectangles', 'Résoudre un triangle, c’est trouver chaque côté et chaque angle manquant. Avec deux côtés, utilise le théorème de Pythagore (cathète² + cathète² = hypoténuse²) pour le troisième côté, puis un rapport inverse comme tan⁻¹(opposé/adjacent) pour un angle. Avec un côté et un angle, choisis le rapport qui relie le côté connu au côté cherché, comme sin A = opposé / hypoténuse, et isole-le. L’autre angle aigu vaut toujours 90° moins le premier. Garde la calculatrice en mode degrés.'],
};

for (const topic of topics) {
  const [title, bc] = TOPICS[topic.id] ?? [];
  if (title) exact[topic.title] = title;
  topic.bcContent.forEach((c, i) => bc?.[i] && (exact[c] = bc[i]));
  for (const l of topic.lessons) {
    const [lt, ex] = LESSONS[l.id] ?? [];
    if (lt) exact[l.title] = lt;
    if (ex) exact[l.explanation] = ex;
  }
}
