export default class ChatRepository {
	constructor() {
		this.messageHistory = [];
	}

	addMessage(text, author, isCurrentAuthor) {
		this.messageHistory.push({
			text: text,
			author: author,
			isCurrentAuthor: isCurrentAuthor,
		});
	}
}
