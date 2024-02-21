export default class ChatRepository {
	constructor() {
		this.messageHistory = [];
	}

	addMessage(text, author, isCurrentAuthor) {
		if (text == null || text.length == 0) {
			return false;
		}
		if (author == null || author.length == 0) {
			author = 'Anonymous';
		}
		this.messageHistory.push({
			text: text,
			author: author,
			isCurrentAuthor: isCurrentAuthor,
		});
		return true;
	}
}
