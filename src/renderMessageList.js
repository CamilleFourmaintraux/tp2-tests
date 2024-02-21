export function renderMessage(message) {
	let article = '<article>';
	if (message.isCurrentAuthor) {
		article = '<article class="me">';
	}
	return (
		article +
		`
				<p class="author">` +
		message.author +
		`</p>
				<p class="message">` +
		message.text +
		`</p>
			</article>`
	);
}

export default function renderMessageList(messages) {
	return messages.map(renderMessage).join('');
}
