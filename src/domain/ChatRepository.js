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
		if (this.messageHistory.length >= 20) {
			this.messageHistory.shift();
			this.messageHistory[19] = {
				text: text,
				author: author,
				isCurrentAuthor: isCurrentAuthor,
				date: Date.now(),
			};
		} else {
			this.messageHistory.push({
				text: text,
				author: author,
				isCurrentAuthor: isCurrentAuthor,
				date: Date.now(),
			});
		}
		console.log(this.messageHistory);
		return true;
	}

	/*shift() {
		for (let i = 0; i < this.messageHistory.length - 1; i++) {
			this.messageHistory[i] = this.messageHistory[i + 1];
		}
	}*/
}
