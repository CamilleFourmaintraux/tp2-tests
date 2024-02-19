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
- [Résumé](#résumé)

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

TBD
TBD
TBD
TBD

Comme vu en cours de qualité de dev, il est important de séparer le domaine (cœur métier du logiciel) des frameworks et
librairies. On va donc commencer par créer notre espace de nommage domain. Créez un dossier `server/src/domain` on va y
déposer notre première classe, la classe `Author` comme en java la convention, c'est de mettre les noms de classe en
UpperCamelCase.

Créez un fichier `server/src/domain/chat.ts` qui va déclarer et exporter le type `Author`. L'auteur d'un message à 2
attributs `name` de type string et `id` de type string

Ce qui donne :

```typescript
export class Author {
	id: string;
	name: string;

	constructor(id: string, name: string) {
		this.id = id;
		this.name = name;
	}
}
```

Par défaut les attributs sont publics en TypeScript, il lui faut malgré tout un constructeur pour être certain que les
champs ne soient pas nuls. Pour ajouter un attribut optionnel un surnom par exemple, on utilise la syntaxe suivante :

```typescript
nickName ? : string
```

En TypeScript il existe 4 modifieurs de visibilité :

- private : accessible uniquement dans la classe,
- protected : accessible dans les classes héritées,
- public : accessible partout,
- static : accessible au niveau de la classe plutôt que d’une instance (Comme en java).

On va ajouter un nouveau test pour vérifier qu'à la réception de l'événement 'join' on enregistre bien dans notre '
repository' l'auteur correspondant. Créez dans le domain un fichier `chat.test.ts` avec ce contenu

```typescript
import { Author, ChatServer, MessagesRepository, SimpleMessagesRepository } from './chat';

describe('When receive', () => {
	describe('join event', () => {
		it('should save the author', function() {
			const messagesRepository: MessagesRepository = new SimpleMessagesRepository();
			const chatServer = new ChatServer(messagesRepository);
			chatServer.onReceive({ type: 'join', name: 'Linus', authorId: '1' });
			expect(messagesRepository.getAuthorNameFor('1')).toEqual('Linus');
		});
	});
});
```

Ce test nous apprend plusieurs choses :

- Toutes les données sont enregistrées dans un repository respectant l'interface `MessagesRepository`
- `ChatServer` s'initialise avec un repository en paramètre du constructeur
- notre `SimpleMessagesRepository` implémente l'interface `MessagesRepository`
- `MessagesRepository` présente 1 méthode `getAuthorNameFor`
- la méthode `onReceive` de `ChatServer` prend en paramètre un message venant du client composé d'un attribut type, d'un
  attribut name et d'un attribut authorId.

Je vous propose les implémentations suivantes :

```typescript
export class ChatServer {
	private _repository: MessagesRepository;

	constructor(messagesRepository: MessagesRepository) {
		this._repository = messagesRepository;
	}

	onReceive(clientMessage: { name: string; type: string, authorId: string }) {
		return undefined;
	}
}
```

```typescript
export interface MessagesRepository {
	getAuthorNameFor(authorId: string): string;
}
```

```typescript
export class SimpleMessagesRepository implements MessagesRepository {
	private _authors: { [id: string]: Author } = {};

	addAuthor(author: Author): void {
	}

	getAuthorNameFor(authorId: string): string {
		return '';
	}
}
```

Faisons passer ce test au vert sans mauvaise fois. Je vous propose cette implémentation :

```typescript
export class ChatServer {
	private _repository: MessagesRepository;

	constructor(messagesRepository: MessagesRepository) {
		this._repository = messagesRepository;
	}

	onReceive(clientMessage: { name: string; type: string, authorId: string }) {
		this._repository.addAuthor({
			id: clientMessage.authorId,
			name: clientMessage.name,
		});
		return;
	}
}

export interface MessagesRepository {
	addAuthor(author: Author): void;

	getAuthorNameFor(authorId: string): string;
}
```

```typescript
export class SimpleMessagesRepository implements MessagesRepository {
	private _authors: { [id: string]: Author } = {};

	addAuthor(author: Author): void {
		this._authors[author.id] = author;
	}

	getAuthorNameFor(authorId: string): string {
		return this._authors[authorId].name;
	}
}
```

Ce code nous apprend une chose sur typescript :

- il est possible de créer un `Author` sans passer par `new Author` il est possible de directement construire un
  objet `{ id: '1', name: 'Linus' }` ça n'est possible que parce que les attributs sont
  publics.

Pour l'instant, il est possible de passer toute l'œuvre de Shakespeare comme type de MessageClient. Limitons ça.

On commence par définir un type alias `ClientMessage`, c'est-à-dire un nom pour représenter une structure sans méthode
avec que des attributs publics ou un type natif.

```typescript
type ClientMessage = { name: string; type: string, authorId: string };
```

Nous pouvons même aller un peu plus loin et spécifier que nous n'avons pour l'instant que la string 'join'
comme `ClientMessage.type`

```typescript
type Join = 'join';
type ClientMessage = { name: string; type: Join, authorId: string };
```

Ajoutons un test pour vérifier qu'à la réception d'un `ClientMessage` de type 'newMessage', notre repository contient
bien notre nouveau message dans l'historique des messages.

```typescript
describe('new message event', () => {
	it('should save the message in history', function() {
		const repository = fakeRepositoryWithLinus();
		const chatServer = new ChatServer(repository);
		chatServer.onReceive({ type: 'newMessage', text: 'Bonjour tout le monde' });
		expect(repository.history()).toEqual([{ author: linus(), text: 'Bonjour tout le monde' },]);
	});
});
```

Si votre IDE est bien configuré, il devrait vous indiquer qu'il n'est pas possible de passer ce message client à `onReceive()`

Corrigeons ça :

```typescript
type JoinMessage = { name: string; type: 'join', authorId: string };
type NewMessage = { text: string; type: 'newMessage', authorId: string };
type ClientMessage = JoinMessage | NewMessage;
export type ChatMessage = { author: Author, text: string };

export class ChatServer {
	...
	onReceive(clientMessage: ClientMessage) {
		switch (clientMessage.type) {
            case 'join':
		        ...
				return;
			case 'newMessage':
				this._repository.addMessage({
						author: {
							id: clientMessage.authorId,
							name: this._repository.getAuthorNameFor(clientMessage.authorId),
						},
						text: clientMessage.text,
					},
				);
		}
	}
}
```

Branchons tout ça sur le code actuel dans le fichier `index.js` du serveur, on remplace :

```javascript
const messageHistory = []
```

par

```javascript
const repository = new SimpleMessagesRepository();
const chatServer = new ChatServer(repository);
```

Et maintenant on branche notre chatServer dans le code legacy (./server/src/index.js) :

```diff
-const messageHistory = []; // modèle de données
+const repository = new SimpleMessagesRepository();
+const chatServer = new ChatServer(repository);
 // connexion d'un nouveau client au serveur websocket
 // (déclenché par la ligne `const socket = io();` du client)
 io.on('connection', socket => {
        console.log(`Nouvelle connexion du client ${socket.id}`);
-       socket.emit('messagesUpdated', messageHistory);
+       socket.emit('messagesUpdated', repository.history());

        // réception du nom de l'internaute
        socket.on('join', name => {
-               socket.data.name = name;
+               chatServer.onReceive({type: 'join', name, authorId: socket.id})
        });

        // réception d'un nouveau message
        socket.on('newMessage', message => {
-               messageHistory.push({
-                       author: {
-                               id: socket.id,
-                               name: socket.data.name,
-                       },
-                       text: message,
-               });
+               chatServer.onReceive({type: 'newMessage', text: message, authorId: socket.id})
                // envoi de l'historique mis à jour à tous les clients connectés (broadcast)
-               io.emit('messagesUpdated', messageHistory);
+               io.emit('messagesUpdated', repository.history());
        });

```

Une fois tout transpilé en ES6, on peut relancer le serveur pour tester end to end avec un navigateur :
1. **Remplacez la clé main de votre fichier package.json par la version compilée du code :**
	```json
	"main": "server/build/server/src/index.js",
	```
	Comme typescript compile nos modules ES6 en modules CommonJS, modifiez aussi la clé `"type"` :
	```diff
	- "type": "module",
	+ "type": "commonjs",
	```
2. Si le système de modules change côté serveur, ce n'est pas le cas pour les fichiers du client (front) qui restent sur des modules ES6, **il faut donc modifier un peu la configuration de webpack :**
	```diff
	rules: [
		{
			test: /\.js$/, // tous les fichiers js ...
			exclude: /node_modules/, // ... sauf le dossier node_modules ...
			use: {
				// ... seront compilés par babel !
				loader: 'babel-loader',
			},
	+		type: 'javascript/esm', // permet l'utilisation des modules ES6
		},
	],
	```
3. **Dans un terminal lancez la compilation du serveur avec la commande `npm run watch:server`**
4. **Dans un 2e terminal lancez le serveur avec la commande `npm run dev`**
5. **Ouvrez la page http://localhost:8000 et vérifiez que tout fonctionne comme avant**

Nous avons évoqué la notion de namespace sans l'utiliser. En java nous avons des packages pour éviter les conflits de nommage, si l'on souhaite par exemple avoir deux classes `Message` une pour définir les messages de chat, et l'autre pour définir des messages applicatifs. En java, on peut les ranger dans 2 packages différents et c'est l'import qui permettra d'avoir le bon. En typescript, il est possible de définir un espace de nommage :

```typescript
namespace Domain {
  export type ChatMessage = { author: Author, text: string };
  ...
}
```

Pour utiliser ChatMessage, il faudra alors le préfixer de Domain.

```typescript
import * as Domain from 'domain';
...
Domain.ChatMessage
```

Nous avons maintenant un cœur domaine en ts et l'utilisation de nos lib externes en js ... Dans un contexte de clean architecture notre domaine est bien pure, nos adaptateurs le sont moins.

# Résumé

En configurant le projet pour avoir à la fois du Typescript et du Javascript, nous avons eu (au détail près de la configuration précédente que nous aurions put faire avant) tout le temps un projet capable de partir en production à chaque commit.

Le fait d'ajouter progressivement du code sans forcément l'activer est une pratique courante pour faire une migration, ajouter une fonctionnalité ou restructurer du code legacy.

Côté Typescript nous avons vue :

* les classes
* les interfaces
* les types alias, notez que type alias et interface sont transpilés de la même façon en ES5 et ES6.
* les namespaces
* la façon de typer une Map
* la façon de typer un tableau
* la façon de typer des fonctions (paramètres et retour)
* la façon de construire des instances de classes et des instances de type alias.

Côté jest nous avons vue :

* comment regrouper des tests de façon logique avec `describe`
* comment écrire un test avec `it` qui est un alias de `test`
* et la syntaxe des asserts

Nous n'avons pas regardé de près toutes les focntions disponibles en sortie du `expect()` mais je vous laisse lire : https://jestjs.io/docs/expect#matchers

Notez que pour désactiver un test, par exemple dans le cadre d'une double boucle TDD, il "suffit" de renomer le test `xit` ou de remplacer `it(` par `it.skip(`






