import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { renderMessage } from './renderMessageList.js';
/**
 * Permet de nettoyer une chaîne HTML des tabulations et retours à la ligne
 * afin de comparer plus facilement l'égalité de deux chaînes.
 * @param htmlString la chaîne HTML à nettoyer
 * @return la chaîne nettoyée
 */
function sanitizeHtml(htmlString) {
	return htmlString.replaceAll(/[\n|\t]/g, '');
}

describe('renderMessage', () => {
	it('should return the right html markup', () => {
		const message = { text: 'Say my name !', author: 'Walter' };
		const expectedHtml = sanitizeHtml(`<article>
				<p class="author">Walter</p>
				<p class="message">Say my name !</p>
			</article>`);
		assert.strictEqual(sanitizeHtml(renderMessage(message)), expectedHtml);
	});
});
