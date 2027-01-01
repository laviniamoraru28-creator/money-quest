import assert from "node:assert/strict";
import { LOCALES } from "../src/i18n/config";
import { firstMoneyBook } from "../src/content/original-books";
import { draftReaderPresentation, draftShelfPresentation } from "../src/lib/i18n/library-presentation";

assert.equal(firstMoneyBook.chapters.length, 8, "Keep the complete source manuscript");

for (const locale of LOCALES) {
  const { book } = draftReaderPresentation(firstMoneyBook, locale);
  const shelfBook = draftShelfPresentation(locale).books.find((entry) => entry.slug === book.slug);

  assert.equal(book.chapters.length, 5, locale + ": public edition");
  assert.ok(book.description.trim(), locale + ": public synopsis");
  assert.equal(shelfBook?.description, book.description, locale + ": shelf and reader use the same synopsis");
}

assert.doesNotMatch(draftReaderPresentation(firstMoneyBook, "en").book.description, /\b(?:eight|8) chapters\b/i);
assert.doesNotMatch(draftReaderPresentation(firstMoneyBook, "ro").book.description, /\b(?:opt|8) capitole\b/i);
