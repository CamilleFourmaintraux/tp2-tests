const userName =
	sessionStorage.getItem('userName') ||
	window.prompt('veuillez entrer votre nom', '');
sessionStorage.setItem('userName', userName);

// affichage de la liste des messages
const messagesContainer = document.querySelector('.message-history');
const messageHistory = [];
const bc = new BroadcastChannel('JSelegram');
bc.addEventListener('message', event => {
	messageHistory.push(event.data);
	renderMessages();
});

function renderMessages() {
	// remplissage des messages
	messagesContainer.innerHTML = messageHistory
		.map(
			message =>
				`<article class="${message.author === userName ? 'me' : ''}">
					<p class="author">${message.author}</p>
					<p class="message">${message.text}</p>
				</article>`
		)
		.join('');
	// scroll auto
	messagesContainer.scrollTo({
		top: messagesContainer.scrollHeight,
		behavior: 'smooth',
	});
}

// soumission d'un nouveau message
const newMessageForm = document.querySelector('.new-message-form'),
	input = newMessageForm.querySelector('input[name=message]');

newMessageForm.addEventListener('submit', event => {
	event.preventDefault();
	// envoie le nouveau message
	bc.postMessage({ author: userName, text: input.value });
	messageHistory.push({ author: userName, text: input.value });
	renderMessages();
	// vide le champ de saisie
	input.value = '';
	// remet le focus dans le champ de saisie
	input.focus();
});
