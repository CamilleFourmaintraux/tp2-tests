import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import ChatRepository from './ChatRepository.js';

describe('ChatRepository', () => {
	it('should save message', () => {
		const chatRepository = new ChatRepository();
		chatRepository.addMessage('Say my name !', 'Walter', true);
		assert.deepStrictEqual(chatRepository.messageHistory, [
			{ author: 'Walter', text: 'Say my name !', isCurrentAuthor: true },
		]);
		chatRepository.addMessage('Ok', null, false);
		assert.deepStrictEqual(chatRepository.messageHistory.slice(-1), [
			{ author: 'Anonymous', text: 'Ok', isCurrentAuthor: false },
		]);
		chatRepository.messageHistory = [];
		chatRepository.addMessage('', 'Walter', true);
		assert.deepStrictEqual(chatRepository.messageHistory, []);
		chatRepository.messageHistory = [];
		for (let i = 0; i < 25; i++) {
			chatRepository.addMessage('Message ' + i, 'Walter', true);
		}
		assert.deepStrictEqual(chatRepository.messageHistory.length, 20);
	});
});
