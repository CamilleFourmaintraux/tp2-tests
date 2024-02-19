![](./images/readme/header.jpg)

_**Dans le précédent TP vous avez appris à manipuler le canvas, à dessiner, à animer, en fonction d'actions de l'utilisateur.rice.**_

_**Dans ce nouveau TP, nous allons nous poser deux minutes pour essayer de voir comment on peut organiser notre code plus "proprement", et notamment grâce aux tests automatisés.**_

## Objectifs <!-- omit in toc -->
- Mettre en place des tests unitaires avec Node.js
- Améliorer l'architecture du code tout en le rendant plus facilement testable

## Sommaire <!-- omit in toc -->
- [A. Préparatifs](#a-préparatifs)
- [C. Node test runner](#c-node-test-runner)
- [D. Des classes, des interfaces et des espaces de nommage](#d-des-classes-des-interfaces-et-des-espaces-de-nommage)
	- [D.1. Domaine](#d1-domaine)
	- [D.2. Intégration](#d2-intégration)
	- [D.3. BroadcastChannel](#d3-broadcastchannel)
- [E. Cahier des charges final](#e-cahier-des-charges-final)

# A. Préparatifs

**Ce repo contient du code HTML/CSS et JS qui va servir de base à la suite de ce TP.** Il s'agit d'un embryon d'application de chat qui va nous permettre de mettre en oeuvre plusieurs principes et bonnes pratiques de développement.

1. **Commencez par faire un fork du TP en vous rendant directement sur https://gitlab.univ-lille.fr/jsae/tp2-tests/-/forks/new**

	Pour le `namespace` choisissez de placer le fork dans votre profil utilisateur.\
	Pour `Visibility Level` sélectionnez le **mode "private"**

2. **Ajoutez votre encadrant.e de TP en tant que "reporter"** (`@patricia.everaere-caillier` ou `@thomas.fritsch`)
3. **Ouvrez le dossier du TP dans vscode.**
4. **Installez les dépendances du projet** avec `npm i`
5. **Lancez webpack-dev-server** avec `npm start`

	Vous vous souvenez à quoi sert **exactement** webpack-dev-server ? Non ? Alors faites vite fait un tour ici : https://gitlab.univ-lille.fr/js/tp3/-/blob/main/C-modules.md#c6-webpack-live-reload

6. **Lancez une session de debug dans vscode en appuyant sur la touche <kbd>F5</kbd>.**

7. **Vérifiez que le rendu dans le navigateur est bien le suivant**, et si oui, vous allez pouvoir passer à la suite.

	<img src="images/readme/screen-00.png" />


# C. Node test runner

**Il existe de nombreuses bibliothèques permettant de rédiger des tests en JavaScript ([jest](https://jestjs.io/), [mocha](https://mochajs.org/), etc.) mais depuis Node.js 20, il existe un outil de test "intégré" à node et qui couvre les principaux besoins.**

Avant de nous lancer, il faut modifier un tout petit peu notre config : pour permettre d'utiliser les instructions `import`/`export` dans nos tests, il faut ajouter une clé `"type"` dans le fichier `package.json` (_par exemple juste après la clé "main"_):
```json
"type": "module",
```
Enfin, modifiez le début du fichier `/webpack.config.js` comme ceci :
```diff
- const path = require('path');
+ import path from 'path';

- module.exports = {
+ export default {
	// Fichier d'entrée :
	entry: './src/main.js',
	// Fichier de sortie :
	output: {
- 		path: path.resolve(__dirname, './build'),
+ 		path: path.resolve(import.meta.dirname, './build'),
		filename: 'main.bundle.js',
		publicPath: '/build/',
	},
```


**Ceci étant fait, nous allons maintenant pouvoir écrire notre premier test avec Node.**

Pour l'exemple, commencez par créer un fichier `/src/lib.js` avec une simple fonction qui retourne `'OK'` :
```js
export function sayOK() {
	return 'OK';
}
```

Créez maintenant un fichier `/src/lib.test.js` dans lequel on va coder un exemple de test simple :

```typescript
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sayOK } from './lib.js';

describe('sayOK', () => {
	it('should return OK', () => {
		assert.strictEqual(sayOK(), 'OK');
	});
});
```

> **La fonction** [**`describe`** _(doc)_](https://nodejs.org/api/test.html#describeit-syntax) permet de regrouper des tests de façon logique. Il est possible d'imbriquer plusieurs `describe` pour avoir plusieurs niveaux de regroupement.
>
> **La fonction** [**`it`** _(doc)_](https://nodejs.org/api/test.html#describeit-syntax) permet de déclarer un nouveau test.
>
> **L'objet [`assert` _(doc)_](https://nodejs.org/api/assert.html#assert)** permet de valider/vérifier/comparer des valeurs. Ici nous avons utilisé la méthode [`assert.strictEqual()` _(doc)_](https://nodejs.org/api/assert.html#assertstrictequalactual-expected-message) qui prend en paramètre la valeur reçue et la valeur attendue. En Junit 5, nous aurions écrit `Assertions.assertEquals("OK", sayOK())`.

Vous pouvez maintenant lancer ce test en tapant dans un terminal :
```bash
node --test
```

Si tout se passe bien, vous devriez avoir le résultat suivant :

<img src="images/readme/node-test.png">

Parfait 👌

Pour se faciliter la vie, et comme on l'a vu en TP de JS, on peut simplifier le lancement de commandes en ajoutant des "scripts" dans le fichier `package.json` : modifiez le script "test" (déjà existant) et ajoutez un nouveau script `test:watch` :

```json
{
  "scripts": {
    "test": "node --test",
    "test:watch": "node --test --watch"
	// ...
  }
}
```

Vous allez maintenant pouvoir lancer le script `npm test` (raccourci pour `npm run test`) : en principe le test se lance comme avant.

Tentez maintenant `npm run test:watch` : le script ne vous rend pas la main et relance les tests dès qu'un fichier est modifié (_fichier testé ou fichier de test_) ! Pratique !

# D. Des classes, des interfaces et des espaces de nommage

Maintenant que vos environnements de dev et de test sont prêts, nous allons pouvoir commencer à développer notre application en appliquant les principes vus en cours de qualité de dev.

**L'objectif de ce TP est en effet de développer une petite application de chat.**

Pour développer ce chat, du code vous est fourni dans le fichier `/src/main.js` : vous y trouverez déjà :
- un début de boucle d'affichage des messages (_fonction `render()` qui utilise une fonction définie dans le module `/src/renderMessageList.js`_).
- et la gestion du formulaire d'ajout de message (_fonction `handleFormSubmit`_)


## D.1. Domaine
Comme vu en cours de qualité de dev, il est important de séparer le domaine (cœur métier du logiciel) des frameworks et librairies. On va donc commencer par créer notre espace de nommage `"domain"`.

1. **Créez un dossier `/src/domain`**
2. **Pour distinguer les différents utilisateurs de notre chat, codez une classe `Author` dans un module `/src/domain/Author.js`**, exportée par défaut

	Cette classe aura pour le moment un seul attribut appelé `name` rempli via le constructeur de la classe.
3. **Créez ensuite un fichier de test nommé `ChatRepository.test.js`** (_dans `/src/domain/`_) et ajoutez-y le test suivant :

	```js
	import assert from 'node:assert/strict';
	import { describe, it } from 'node:test';
	import ChatRepository from './ChatRepository.js';

	describe('ChatRepository', () => {
		it('should save message', () => {
			const chatRepository = new ChatRepository();
			chatRepository.addMessage('Say my name !', 'Walter');
			assert.deepStrictEqual(
				chatRepository.messageHistory,
				[
					{ author: 'Walter', text: 'Say my name !' },
				]
			);
		});
	});
	```

	> _**NB :** on utilise cette fois la méthode [`assert.deepStrictEqual()` (doc)](https://nodejs.org/api/assert.html#assertdeepstrictequalactual-expected-message) qui permet de comparer l'équivalence de deux objets, propriété par propriété._

	Ce test va vous guider dans le développement d'une classe `ChatRepository` dont le rôle sera de gérer toute la logique "métier" de notre chat (envoi/réception/récupération de l'historique, etc.).


	Pour que ce nouveau test soit pris en compte, stoppez puis relancez la commande `npm run test:watch`. En principe une erreur doit s'afficher puisque la classe ChatRepository n'existe pas encore !

	<img src="images/readme/test-chatrepository-error.png">

4. **A l'aide du test ci-dessus, développez la classe `ChatRepository` de manière à ce que le test passe au vert :**

	<img src="images/readme/test-chatrepository-success.png">

## D.2. Intégration

**Maintenant que votre classe métier fonctionne et que son test est OK, c'est le moment de l'utiliser dans votre application !**

1. **Instanciez la classe dans votre `main.js` et :**
	- utilisez la méthode `addMessage()` dans la fonction `handleFormSubmit()`
	- utilisez la propriété `messageHistory` dans la fonction `render()`

	Normalement, si vous ne touchez pas à la fonction `renderMessage()`, le texte que vous tapez dans le champ de saisie et votre nom d'utilisateur seront ignorés :

	<img src="images/readme/rendermessage-en-dur.png">

	En effet, la fonction `renderMessage`, utilisée dans la fonction `renderMessageList()` retourne pour le moment un code HTML "en dur" et ignore le message qui lui est passé en paramètre. On va voir dans le point suivant comment régler ça à l'aide là aussi d'un test.

2. **Pour faire en sorte que `renderMessage()` fonctionne comme attendu, ajoutez un test dans un fichier `src/renderMessageList.test.js` avec le code suivant :**

	```js
	import assert from 'node:assert/strict';
	import { describe, it } from 'node:test';
	import { renderMessage } from './renderMessageList.js';
	/**
	 * Permet de nettoyer une chaîne HTML des tabulations et retours à la ligne
	 * afin de comparer plus facilement l'égalité de deux chaînes.
	 * @param htmlString la chaîne HTML à nettoyer
	 * @return la chaîne nettoyée
	 */
	function sanitizeHtml(htmlString){
		return htmlString.replaceAll(/[\n|\t]/g, '');
	}

	describe('renderMessage', () => {
		it('should return the right html markup', () => {
			const message = {text: 'Say my name !', author: 'Walter'};
			const expectedHtml = sanitizeHtml(`<article class="me">
					<p class="author">Walter</p>
					<p class="message">Say my name !</p>
				</article>`);
			assert.strictEqual(sanitizeHtml(renderMessage(message)), expectedHtml);
		});
	});
	```

	Comme tout à l'heure, pour que ce nouveau test soit pris en compte, **stoppez puis relancez** la commande `npm run test:watch`. Et comme tout à l'heure aussi, le test est en **erreur**, à vous de le faire passer au vert !

	Une fois le test au vert, si tout s'est bien passé, votre application doit maintenant afficher correctement les messages que vous tapez, sans rien changer d'autre dans le code :

	<img src="images/readme/rendermessage-ok.png">

## D.3. BroadcastChannel

**Pour faire en sorte qu'on se sente moins seul dans ce chat (_en attendant le prochain TP sur Node.js et Socket.io ..._) je vous propose d'utiliser la classe [`BroadcastChannel` _(mdn)_](https://developer.mozilla.org/fr/docs/Web/API/Broadcast_Channel_API) pour permettre de discuter entre 2 fenêtres/onglets différents du navigateur :**

<img src="images/readme/chat-broadcastchannel.png">

1. **A l'aide de la documentation de [`BroadcastChannel` _(mdn)_](https://developer.mozilla.org/fr/docs/Web/API/Broadcast_Channel_API) faites en sorte que l'on puisse envoyer et recevoir des messages d'une fenêtre à l'autre.**

	<img src="images/readme/chat-broadcastchannel-melange.png">

	Pour le moment les messages s'affichent toujours du même côté du chat et en jaune car notre domaine n'est pas capable de faire la différence entre les messages tapés par nous et ceux qu'on reçoit depuis le BroadcastChannel, c'est normal.

1. **Pour faire la distinction entre les messages reçus et ceux envoyés, je vous propose d'ajouter une propriété `currentAuthor` dans la classe `ChatRepository`.**

	L'objectif de cette propriété sera de modifier la méthode `addMessage` pour qu'elle ajoute dans chaque message une propriété `isCurrentAuthor` : si l'auteur du message courant est le même que le `currentAuthor` alors `isCurrentAuthor` est à `true`, sinon il est à `false`.

	Faites la modification de `addMessage()`.

	> _**NB :** le test `ChatRepository should save message` passe en erreur ce qui est normal puisque la "forme", de l'objet créé par addMessage a changé : on a maintenant une propriété `isCurrentAuthor` ! Vous allez régler ce problème dans le point suivant..._

2. **Corrigez le test "ChatRepository should save message" pour qu'il repasse au vert.**

3. **L'erreur précédente, même si elle est maintenant corrigée, a fait apparaître un manque dans les tests de notre application :** on a rajouté une fonctionnalité (le `isCurrentAuthor`) mais sans la tester.

   Ajoutez donc des tests pour les différentes combinaisons de `isCurrentAuthor` et de `addMessage` :
   - `addMessage` du `currentAuthor`,
   - `addMessage` de quelqu'un d'autre,
   - 2 `addMessage` différents (_l'un du `currentAuthor`, l'autre de quelqu'un d'autre_)

4. **Si tous vos tests sont OK on peut alors utiliser la propriété `isCurrentAuthor` dans la fonction `renderMessage()` :** la classe CSS `"me"` ne doit être ajoutée que si `isCurrentAuthor` vaut `true`.

	A nouveau un test va passer au rouge : c'est normal car isCurrentAuthor n'est pas pris en compte dans le test `"renderMessage should return the right html markup"`.

	Corrigez le test et ajoutez en un deuxième pour le cas où `isCurrentAuthor` est `true`.

**Normalement ça y est votre chat "de base" doit fonctionner, avec une logique "métier" séparée de l'UI, et avec pas mal de tests unitaires opérationnels 👌👌👌**


# E. Cahier des charges final

**Maintenant que la base du chat fonctionne, et que vous savez faire des tests en JS, voyons si vous pouvez, ⚠️⚠️⚠️ EN TDD ⚠️⚠️⚠️ ajouter les fonctionnalités suivantes dans le domaine et donc dans votre application :**
- vérifier que l'auteur n'est pas vide
- vérifier qu'un message saisi n'est pas vide
- limiter l'historique des messages aux 20 derniers messages
- ajouter automatiquement la date du message
- vérifier que si l'on reçoit deux messages dans le désordre (date plus ancienne en dernier), la liste est bien triée par date chronologique