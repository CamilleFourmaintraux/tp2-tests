export default class ChatRepository {
	constructor() {
		this.messageHistory = [];
	}

	addMessage(text, author, isCurrentAuthor) {
		if (author == null || author.length == 0) {
			author = 'Anonymous';
		}
		this.messageHistory.push({
			text: text,
			author: author,
			isCurrentAuthor: isCurrentAuthor,
		});
	}
}
