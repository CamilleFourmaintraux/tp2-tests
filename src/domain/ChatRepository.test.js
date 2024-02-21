import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import ChatRepository from './ChatRepository.js';

describe('ChatRepository', () => {
	it('should save message', () => {
		const chatRepository = new ChatRepository();
		chatRepository.addMessage('Say my name !', 'Walter', true);
		assert.deepStrictEqual(chatRepository.messageHistory, [
			{
				author: 'Walter',
				text: 'Say my name !',
				isCurrentAuthor: true,
			},
		]);
	});
	it('should change null authors', () => {
		const chatRepository = new ChatRepository();
		chatRepository.addMessage('Imnull', null, false);
		assert.deepStrictEqual(chatRepository.messageHistory.slice(-1), [
			{
				author: 'Anonymous',
				text: 'Imnull',
				isCurrentAuthor: false,
			},
		]);
	});
	it('should change empty authors', () => {
		const chatRepository = new ChatRepository();
		chatRepository.addMessage('Imempty', '', false);
		assert.deepStrictEqual(chatRepository.messageHistory.slice(-1), [
			{
				author: 'Anonymous',
				text: 'Imempty',
				isCurrentAuthor: false,
			},
		]);
	});

	it('should stop null message', () => {
		const chatRepository = new ChatRepository();
		chatRepository.addMessage(null, 'Walter', true);
		assert.deepStrictEqual(chatRepository.messageHistory, []);
	});

	it('should stop empty message', () => {
		const chatRepository = new ChatRepository();
		chatRepository.addMessage('', 'Walter', true);
		assert.deepStrictEqual(chatRepository.messageHistory, []);
	});

	it('should prevent more then 20 messages in chatHistory', () => {
		const chatRepository = new ChatRepository();
		for (let i = 0; i < 25; i++) {
			chatRepository.addMessage('Message ' + i, 'Walter', true);
		}
		assert.deepStrictEqual(chatRepository.messageHistory.length, 20);
	});

	it('should add the date', () => {
		const chatRepository = new ChatRepository();
		chatRepository.addMessage('Say my name !', 'Walter', true);
		assert.deepStrictEqual(chatRepository.messageHistory, [
			{
				text: 'Say my name !',
				author: 'Walter',
				isCurrentAuthor: true,
				date: Date.now(),
			},
		]);
	});
});
