// Interface language (English / French). Keys are the English strings used in the UI.
// Lesson content is separate: data/curriculum.fr.json is used automatically when it exists.
import * as S from './store.js';

const FR = {
  'Skip to content': 'Aller au contenu', 'Today': 'Aujourd’hui', 'Learn': 'Apprendre', 'Tutor': 'Tuteur', 'Settings': 'Réglages', 'Welcome': 'Bienvenue',
  'Mark as done': 'Marquer comme fait', "See this week's plan": 'Voir le plan de la semaine', 'Ask the tutor': 'Demander au tuteur',
  'Jot down what you learned or where you got stuck (optional)': 'Notez ce que vous avez appris ou ce qui vous bloque (facultatif)',
  'Note for this step': 'Note pour cette étape', 'Every task is done.': 'Toutes les tâches sont terminées.',
  'Revisit a week to polish your projects, or download a backup of your progress.': 'Revenez sur une semaine pour peaufiner vos projets, ou téléchargez une sauvegarde de votre progression.',
  'Browse the weeks': 'Parcourir les semaines', 'Tasks done': 'Tâches terminées', 'Day streak': 'Jours d’affilée', 'Studied today': 'Étudié aujourd’hui',
  'The full programme': 'Le programme complet', 'Complete every week, in order': 'Terminez chaque semaine, dans l’ordre', 'Up next': 'À suivre',
  'Tasks': 'Tâches', 'Day by day': 'Jour après jour', 'You will learn': 'Vous allez apprendre', 'Weekly challenge': 'Défi de la semaine', 'Helpful links': 'Liens utiles',
  'Mark challenge complete': 'Marquer le défi comme réussi', 'Completed. Undo': 'Terminé. Annuler', 'Add a note': 'Ajouter une note', 'Your note': 'Votre note',
  'What did you learn? What would you try next?': 'Qu’avez-vous appris ? Que tenteriez-vous ensuite ?',
  'English and French': 'Anglais et français', 'English': 'Anglais', 'French': 'Français', 'Coming up': 'À venir',
  'No links in your language for this week. Change it in Settings.': 'Aucun lien dans votre langue pour cette semaine. Modifiez-la dans les Réglages.',
  'Your coding experience will make this week quicker. Still complete every task and the challenge.': 'Votre expérience du code accélérera cette semaine. Terminez quand même chaque tâche et le défi.',
  'New to AI? Do the tasks in order. Each one should take 20 to 40 minutes.': 'Nouveau dans l’IA ? Faites les tâches dans l’ordre. Chacune demande 20 à 40 minutes.',
  'Your tutor': 'Votre tuteur',
  'The tutor knows which step you are on and helps you finish it. To switch it on, add a free AI key. It takes about two minutes.': 'Le tuteur sait à quelle étape vous êtes et vous aide à la terminer. Pour l’activer, ajoutez une clé d’IA gratuite. Cela prend environ deux minutes.',
  'Ask anything about your current step, or pick a suggestion below.': 'Posez une question sur votre étape en cours, ou choisissez une suggestion ci-dessous.',
  'Explain this step in simple terms': 'Explique-moi cette étape simplement', 'Give me a practical example': 'Donne-moi un exemple pratique',
  'I am stuck. Give me a hint': 'Je suis bloqué(e). Donne-moi un indice', 'Quiz me on this week': 'Interroge-moi sur cette semaine', 'Review my note on this step': 'Relis ma note sur cette étape',
  'Thinking…': 'Réflexion…', 'Type your question. Press Enter to send.': 'Saisissez votre question. Entrée pour envoyer.', 'Your message': 'Votre message', 'Send': 'Envoyer',
  'Clear conversation': 'Effacer la conversation', 'Tutor settings': 'Réglages du tuteur', 'AI provider': 'Fournisseur d’IA', 'API key': 'Clé API',
  'Saved. Paste a new key to replace it': 'Enregistrée. Collez une nouvelle clé pour la remplacer', 'Paste your key here': 'Collez votre clé ici',
  'Advanced: model name': 'Avancé : nom du modèle', 'Save tutor settings': 'Enregistrer les réglages du tuteur', 'Remove key': 'Supprimer la clé',
  'Your key stays in this browser, is sent only to the provider you chose, and is not included in backups. Use it only on a device you trust.': 'Votre clé reste dans ce navigateur, n’est envoyée qu’au fournisseur choisi et n’est pas incluse dans les sauvegardes. Utilisez-la uniquement sur un appareil de confiance.',
  'You': 'Vous', 'Your name': 'Votre prénom', 'Optional': 'Facultatif', 'Why you are learning AI': 'Pourquoi vous apprenez l’IA', 'Your starting point': 'Votre point de départ',
  'Language for links': 'Langue des liens', 'Hours you can study per day': 'Heures d’étude par jour', 'Appearance': 'Apparence', 'Match my device': 'Suivre mon appareil',
  'Light': 'Clair', 'Dark': 'Sombre', 'AI tutor': 'Tuteur IA', 'Your data': 'Vos données',
  'Progress and notes are saved in this browser only. Download a backup to move to another device or keep it safe.': 'La progression et les notes sont enregistrées dans ce navigateur uniquement. Téléchargez une sauvegarde pour changer d’appareil ou la mettre en sécurité.',
  'Download backup': 'Télécharger la sauvegarde', 'Restore backup': 'Restaurer une sauvegarde', 'Erase all progress': 'Effacer toute la progression',
  'Work faster with AI at my job': 'Travailler plus vite avec l’IA dans mon métier', 'Start or grow a business': 'Lancer ou développer une entreprise',
  'Automate repetitive tasks': 'Automatiser les tâches répétitives', 'Build AI apps and tools': 'Créer des applications et outils d’IA',
  'New to AI': 'Nouveau dans l’IA', 'I use AI tools sometimes': 'J’utilise parfois des outils d’IA', 'I can write some code': 'Je sais écrire un peu de code',
  '1 hour': '1 heure', '1.5 hours': '1,5 heure', '2 hours': '2 heures', '3 hours': '3 heures',
  "Let's set up your path.": 'Configurons votre parcours.',
  'Every lesson in the programme is part of your path. These answers only adjust pacing, tips and, later, how the tutor explains things. You can change them in Settings.': 'Chaque leçon du programme fait partie de votre parcours. Ces réponses ajustent seulement le rythme, les conseils et, plus tard, la façon dont le tuteur explique. Vous pouvez les modifier dans les Réglages.',
  'What should we call you?': 'Comment doit-on vous appeler ?', 'Why are you learning AI?': 'Pourquoi apprenez-vous l’IA ?', 'Where are you starting from?': 'D’où partez-vous ?',
  'Which language do you prefer for learning links?': 'Quelle langue préférez-vous pour les liens d’apprentissage ?', 'How much time can you give each day?': 'Combien de temps pouvez-vous y consacrer chaque jour ?',
  'Start learning': 'Commencer', 'Loading…': 'Chargement…',
  'Nice work. Step completed.': 'Bravo. Étape terminée.', '30 minutes added': '30 minutes ajoutées', 'Backup downloaded': 'Sauvegarde téléchargée', 'Progress erased': 'Progression effacée',
  'Backup restored': 'Sauvegarde restaurée', 'That file could not be read': 'Ce fichier est illisible', 'Not a valid backup file.': 'Fichier de sauvegarde non valide.',
  'Tutor settings saved': 'Réglages du tuteur enregistrés', 'Key removed': 'Clé supprimée', 'Paste your API key first': 'Collez d’abord votre clé API',
  'Erase all progress and notes in this browser? Download a backup first if unsure.': 'Effacer toute la progression et les notes de ce navigateur ? Téléchargez d’abord une sauvegarde en cas de doute.',
  'Replace your current progress with this backup?': 'Remplacer votre progression actuelle par cette sauvegarde ?',
  'Could not reach the AI provider. Check your internet connection.': 'Impossible de joindre le fournisseur d’IA. Vérifiez votre connexion internet.',
  'The provider rejected your API key. Check it in Settings.': 'Le fournisseur a refusé votre clé API. Vérifiez-la dans les Réglages.',
  'Rate limit reached. Wait a minute and try again. Free plans have limits.': 'Limite atteinte. Attendez une minute puis réessayez. Les offres gratuites sont limitées.',
  'The provider sent an empty reply. Try rephrasing your question.': 'Le fournisseur a renvoyé une réponse vide. Reformulez votre question.',
  'Fresh questions from the tutor': 'Nouvelles questions du tuteur', 'No quiz is available for this week yet.': 'Aucun quiz n’est encore disponible pour cette semaine.',
  'Workspace': 'Espace de travail', 'Notes': 'Notes', 'Projects': 'Projets', 'Backup': 'Sauvegarde',
  'Search your notes…': 'Rechercher dans vos notes…', 'All': 'Toutes', 'Task notes': 'Notes de tâches', 'My notes': 'Mes notes',
  'New note': 'Nouvelle note', 'Edit note': 'Modifier la note', 'Save note': 'Enregistrer la note', 'Cancel': 'Annuler', 'Delete': 'Supprimer', 'Edit': 'Modifier',
  'Title': 'Titre', 'Category': 'Catégorie', 'Note': 'Note',
  'Learning notes': 'Notes d’apprentissage', 'Reusable prompt': 'Prompt réutilisable', 'Project idea': 'Idée de projet', 'Question to investigate': 'Question à explorer', 'Reflection': 'Réflexion',
  'No notes yet. Write one above, or add notes to tasks as you learn.': 'Aucune note pour l’instant. Écrivez-en une ci-dessus, ou ajoutez des notes aux tâches au fil de votre apprentissage.',
  'No notes match your search.': 'Aucune note ne correspond à votre recherche.', 'Note deleted': 'Note supprimée', 'Note saved': 'Note enregistrée',
  'Add a title and some text first': 'Ajoutez d’abord un titre et du texte', 'Delete this note?': 'Supprimer cette note ?', 'Delete this project?': 'Supprimer ce projet ?',
  'Four projects that prove what you can do. Tick each milestone as you complete it.': 'Quatre projets qui prouvent ce que vous savez faire. Cochez chaque jalon une fois terminé.',
  'Portfolio projects': 'Projets de portfolio', 'Your own projects': 'Vos propres projets', 'No projects of your own yet.': 'Vous n’avez pas encore de projet personnel.',
  'Complete': 'Terminé', 'Notes, links or demo location': 'Notes, liens ou lieu de la démo', 'No deadline': 'Sans échéance',
  'New project': 'Nouveau projet', 'Project name': 'Nom du projet', 'What problem does it solve, and for whom?': 'Quel problème résout-il, et pour qui ?',
  'Target date': 'Date cible', 'Milestones (one per line)': 'Jalons (un par ligne)', 'Create project': 'Créer le projet', 'Delete project': 'Supprimer le projet',
  'Give your project a name first': 'Donnez d’abord un nom à votre projet', 'Project created': 'Projet créé', 'Project deleted': 'Projet supprimé',
  'Portfolio checklist': 'Liste de contrôle du portfolio',
  'For each finished project, keep a short problem statement, screenshots or a demo, setup instructions and lessons learned.': 'Pour chaque projet terminé, conservez un court énoncé du problème, des captures d’écran ou une démo, les instructions d’installation et les enseignements tirés.',
  'Problem and target user clearly described': 'Problème et utilisateur cible clairement décrits', 'Screenshots or demo captured': 'Captures d’écran ou démo réalisées',
  'README or usage guide written': 'README ou guide d’utilisation rédigé', 'Limitations, privacy and costs documented': 'Limites, confidentialité et coûts documentés',
  'What is saved on this device': 'Ce qui est enregistré sur cet appareil', 'No backup downloaded yet': 'Aucune sauvegarde téléchargée pour l’instant',
  'Your progress lives only in this browser. Download a backup now and then, and before clearing browser data or switching device.': 'Votre progression ne vit que dans ce navigateur. Téléchargez une sauvegarde de temps en temps, et avant d’effacer les données du navigateur ou de changer d’appareil.',
  'Restoring replaces what is saved here. API keys and tutor conversations are never part of a backup.': 'La restauration remplace ce qui est enregistré ici. Les clés d’API et les conversations avec le tuteur ne font jamais partie d’une sauvegarde.',
  'Manage backup and restore': 'Gérer la sauvegarde et la restauration', 'Your progress is saved only in this browser.': 'Votre progression n’est enregistrée que dans ce navigateur.', 'Download a backup': 'Télécharger une sauvegarde',
  'You are offline. Lessons and progress still work; the tutor and Python need internet.': 'Vous êtes hors ligne. Les leçons et la progression fonctionnent ; le tuteur et Python ont besoin d’internet.',
  'Back online.': 'De nouveau en ligne.', 'A new version is ready. Reload to update.': 'Une nouvelle version est disponible. Rechargez pour la mettre à jour.',
  'Practice': 'Pratique', 'Weekly quiz': 'Quiz de la semaine', 'Prompt workshop': 'Atelier de prompts', 'Focus timer': 'Minuteur de concentration',
  'Finish all tasks to unlock the weekly quiz.': 'Terminez toutes les tâches pour débloquer le quiz de la semaine.',
  'Add a tutor key in Settings to take the weekly quiz.': 'Ajoutez une clé de tuteur dans les Réglages pour passer le quiz de la semaine.',
  'Retake the quiz': 'Repasser le quiz', 'Score 80% or more to unlock the next week.': 'Obtenez 80 % ou plus pour débloquer la semaine suivante.', 'Start the quiz': 'Commencer le quiz',
  'Review the week': 'Revoir la semaine', 'Building your quiz…': 'Préparation de votre quiz…', 'Check my answers': 'Vérifier mes réponses',
  'Answer every question first': 'Répondez d’abord à toutes les questions', 'Passed. The next week is now unlocked.': 'Réussi. La semaine suivante est débloquée.',
  'Passed. You have completed the whole programme. Congratulations!': 'Réussi. Vous avez terminé tout le programme. Félicitations !',
  'Not quite. Review the explanations and try again with new questions.': 'Pas tout à fait. Relisez les explications et réessayez avec de nouvelles questions.',
  'Try again with new questions': 'Réessayer avec de nouvelles questions', 'Try again': 'Réessayer', 'Back to the week': 'Retour à la semaine', 'Continue': 'Continuer',
  'Correct.': 'Correct.', 'Incorrect.': 'Incorrect.',
  'This quiz is not available yet. Finish the tasks of that week first.': 'Ce quiz n’est pas encore disponible. Terminez d’abord les tâches de cette semaine.',
  'The tutor could not build a valid quiz. Please try again.': 'Le tuteur n’a pas pu créer un quiz valide. Veuillez réessayer.', 'Quiz passed. Next week unlocked.': 'Quiz réussi. Semaine suivante débloquée.',
  'Python runs in your browser. It cannot read your files or use input().': 'Python s’exécute dans votre navigateur. Il ne peut pas lire vos fichiers ni utiliser input().',
  'Spaced review': 'Révision espacée', 'New mix of 5 questions': 'Nouveau mélange de 5 questions',
  'Before you start': 'Avant de commencer', 'Before you start: what AI does well and where it fails': 'Avant de commencer : ce que l’IA fait bien et où elle échoue',
  'Open the glossary': 'Ouvrir le glossaire', 'Glossary': 'Glossaire', 'Search the glossary…': 'Rechercher dans le glossaire…',
  'View your certificate': 'Voir votre certificat', 'Certificate': 'Certificat', 'Week complete': 'Semaine terminée',
  'Well done. Download a backup of your progress.': 'Bravo. Téléchargez une sauvegarde de votre progression.',
  'Hide completed days': 'Masquer les jours terminés', 'Show completed days': 'Afficher les jours terminés',
  'Task completed': 'Tâche terminée', 'Task marked as not done': 'Tâche marquée comme à faire',
  'Hint': 'Indice', 'Install app': 'Installer l’app',
  'Practice · no score is saved': 'Pratique · aucun score enregistré',
  'Five questions taken from the weeks you have passed. A quick way to keep earlier lessons fresh.': 'Cinq questions tirées des semaines que vous avez réussies. Un moyen simple de garder les leçons précédentes en mémoire.',
  'Pass a weekly quiz first and review questions will appear here.': 'Réussissez d’abord un quiz hebdomadaire et des questions de révision apparaîtront ici.',
  'The key words used across the programme, with plain definitions.': 'Les mots clés utilisés dans tout le programme, avec des définitions simples.',
  'No term matches your search.': 'Aucun terme ne correspond à votre recherche.',
  'Not yet': 'Pas encore', 'Come back to the spaced review to keep this week fresh.': 'Revenez à la révision espacée pour garder cette semaine en mémoire.',
  'Python code': 'Code Python', 'Run code': 'Exécuter le code', 'Stop': 'Arrêter', 'Reset code': 'Réinitialiser le code', 'Output': 'Résultat',
  'Running… The first run also downloads Python (about 10 MB).': 'Exécution… La première fois, Python est aussi téléchargé (environ 10 Mo).', 'Stopped.': 'Arrêté.',
  'Could not load Python. Check your internet connection and try again.': 'Impossible de charger Python. Vérifiez votre connexion internet et réessayez.',
  'Finished. The code printed nothing; add print() to see results.': 'Terminé. Le code n’a rien affiché ; ajoutez print() pour voir les résultats.',
  'Warm-up exercises': 'Exercices d’échauffement', 'Variables and calculations': 'Variables et calculs', 'Loops and dictionaries': 'Boucles et dictionnaires', 'Functions': 'Fonctions',
  'Build a better prompt': 'Construire un meilleur prompt', 'A good prompt has a role, a clear task, context, an output format and quality checks.': 'Un bon prompt comporte un rôle, une tâche claire, un contexte, un format de sortie et des contrôles qualité.',
  'Role': 'Rôle', 'Task': 'Tâche', 'Context': 'Contexte', 'Output format': 'Format de sortie', 'Quality checks': 'Contrôles qualité',
  'e.g. Senior procurement analyst': 'p. ex. Analyste achats senior', 'What exactly should the AI do?': 'Que doit faire exactement l’IA ?',
  'Background, data, audience and constraints': 'Contexte, données, public et contraintes', 'e.g. A comparison table plus recommendations': 'p. ex. Un tableau comparatif et des recommandations',
  'e.g. Flag missing data. Do not invent facts.': 'p. ex. Signaler les données manquantes. Ne rien inventer.', 'Build the prompt': 'Construire le prompt', 'Copy': 'Copier',
  'Ask the tutor to improve it': 'Demander au tuteur de l’améliorer', 'Use my current step as the task': 'Utiliser mon étape actuelle comme tâche',
  'Your prompt will appear here': 'Votre prompt apparaîtra ici', 'Describe the task first': 'Décrivez d’abord la tâche', 'Build the prompt first': 'Construisez d’abord le prompt',
  'Copied to clipboard': 'Copié dans le presse-papiers', 'Select the text and copy it': 'Sélectionnez le texte et copiez-le',
  'Start': 'Démarrer', 'Pause': 'Pause', 'Resume': 'Reprendre', 'Reset': 'Réinitialiser', '40 min · Learn': '40 min · Apprendre', '60 min · Build': '60 min · Créer', '20 min · Review': '20 min · Réviser',
  'Time is logged to your study hours when a session finishes.': 'Le temps est ajouté à vos heures d’étude à la fin de chaque session.',
  'Choose a session length, then press Start.': 'Choisissez une durée de session, puis appuyez sur Démarrer.', 'Session complete. Time logged.': 'Session terminée. Temps enregistré.'
};
const TYPE = { video: 'vidéo', course: 'cours', tool: 'outil' }, LG = { English: 'anglais', French: 'français', Both: 'les deux' };
const PAT = [
  [/^(\d+) tasks? completed$/, (_, n) => `${n} ${n == 1 ? 'tâche terminée' : 'tâches terminées'}`], [/^(\d+) quiz(?:zes)? passed$/, (_, n) => `${n} ${n == 1 ? 'quiz réussi' : 'quiz réussis'}`], [/^(\d+) project milestones? completed$/, (_, n) => `${n} ${n == 1 ? 'jalon de projet terminé' : 'jalons de projet terminés'}`],
  [/^(\d+) portfolio projects? completed$/, (_, n) => `${n} ${n == 1 ? 'projet de portfolio terminé' : 'projets de portfolio terminés'}`], [/^(\d+) h studied$/, (_, n) => `${n} h étudiées`],
  [/^Tasks done: (\d+) of (\d+)$/, 'Tâches terminées : $1 sur $2'], [/^Challenge: (.+)$/, 'Défi : $1'],
  [/^Notes written: (\d+)$/, 'Notes rédigées : $1'], [/^Quiz best: (\d+)%$/, 'Meilleur score du quiz : $1 %'],
  [/^(\d+) weeks? passed so far$/, (_, n) => n == 1 ? '1 semaine réussie jusqu’ici' : `${n} semaines réussies jusqu’ici`],
  [/^Review the (\d+) questions? you missed$/, (_, n) => n == 1 ? 'Relisez la question que vous avez manquée' : `Relisez les ${n} questions que vous avez manquées`],
  [/^Last backup: (.+)$/, 'Dernière sauvegarde : $1'], [/^(\d+) of (\d+) milestones$/, '$1 sur $2 jalons'], [/^Due (.+)$/, 'Échéance : $1'], [/^Week (\d+)$/, 'Semaine $1'],
  [/^Replace your current progress with this backup \((\d+) tasks, (\d+) notes\)\?/, 'Remplacer votre progression actuelle par cette sauvegarde ($1 tâches, $2 notes) ?'],
  [/^Take the Week (\d+) quiz$/, 'Passez le quiz de la semaine $1'], [/^You scored (\d+) of (\d+)\./, 'Votre score : $1 sur $2.'],
  [/^(\d+) questions on this week\. Score 80% or more to move on\. You can retake it with new questions\.$/, (_, n) => `${n} questions sur cette semaine. Obtenez 80 % ou plus pour continuer. Vous pouvez le repasser avec de nouvelles questions.`],
  [/^(\d+) of (\d+) tasks done · (\d+) links?( · around (.+))?$/, (_, a, b, c, _s, d) => `${a} ${a == 1 ? 'tâche terminée' : 'tâches terminées'} sur ${b} · ${c} ${c == 1 ? 'lien' : 'liens'}${d ? ` · vers le ${d}` : ''}`],
  [/^(\d+) video links? for this topic$/, (_, n) => `${n} ${n == 1 ? 'lien vidéo' : 'liens vidéo'} pour ce sujet`],
  [/^Passed\. Best score: (\d+)%/, 'Réussi. Meilleur score : $1 %'], [/^Focus on: /, 'Concentration sur : '],
  [/^Good morning/, 'Bonjour'], [/^Good afternoon/, 'Bon après-midi'], [/^Good evening/, 'Bonsoir'],
  [/^Week (\d+) of (\d+)/, 'Semaine $1 sur $2'], [/^Week (\d+) · /, 'Semaine $1 · '],
  [/^Step (\d+) of (\d+) this week\./, 'Étape $1 sur $2 cette semaine.'],
  [/At ([\d.]+) h a day, you could finish around (.+?)\./, 'À $1 h par jour, vous pourriez finir vers le $2.'],
  [/^(\d+) of (\d+)$/, '$1 sur $2'], [/(\d+)% done/, '$1 % terminé'], [/ · up next/, ' · à suivre'],
  [/^Helping with Week (\d+)/, 'Aide pour la semaine $1'], [/^Note for task (\d+)$/, 'Note pour la tâche $1'],
  [/^Coming up\. Finish Week (\d+) to unlock this week\. You can read ahead; tasks open when you get here\./, 'À venir. Terminez la semaine $1 pour débloquer celle-ci. Vous pouvez lire à l’avance ; les tâches s’ouvrent quand vous y arrivez.'],
  [/^(video|course|tool) · (English|French|Both)$/, (_, a, b) => `${TYPE[a]} · ${LG[b]}`],
  [/^Get a free key:/, 'Obtenir une clé gratuite :'], [/^\. Gemini is the easiest to start with\./, '. Gemini est le plus simple pour commencer.'],
  [/^Default: /, 'Par défaut : '], [/^The provider returned an error \((\d+)\)\./, 'Le fournisseur a renvoyé une erreur ($1).']
];

export const lang = () => S.get().uiLang || (navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en');
export function t(str) {
  if (lang() !== 'fr' || typeof str !== 'string') return str;
  if (Object.hasOwn(FR, str)) return FR[str];
  let s = str;
  for (const [re, r] of PAT) s = s.replace(re, r);
  return s;
}

const SKIP = 'textarea,pre,code,script,style,[translate="no"],.msg:not(.muted)';
const origT = new WeakMap(), origA = new WeakMap();
export function translateTree(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    const p = n.parentElement; if (!p || p.closest(SKIP)) continue;
    const o = origT.get(n) ?? n.nodeValue; origT.set(n, o);
    const m = o.match(/^(\s*)([\s\S]*?)(\s*)$/); if (!m[2]) continue;
    n.nodeValue = m[1] + t(m[2]) + m[3];
  }
  root.querySelectorAll('[placeholder],[aria-label]').forEach(el => {
    if (el.closest('[translate="no"]')) return;
    let o = origA.get(el);
    if (!o) { o = {}; ['placeholder', 'aria-label'].forEach(a => { if (el.hasAttribute(a)) o[a] = el.getAttribute(a); }); origA.set(el, o); }
    for (const a in o) el.setAttribute(a, t(o[a]));
  });
}
