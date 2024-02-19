export function renderMessage() {
	return `<article class="me">
				<p class="author">Auteur</p>
				<p class="message">Message</p>
			</article>`;
}

export default function renderMessageList(messages) {
	return messages.map(renderMessage).join('');
}
