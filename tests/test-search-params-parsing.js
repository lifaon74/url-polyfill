// Standalone Node test for URLSearchParams string parsing.
// Run with: node tests/test-search-params-parsing.js
'use strict';

var assert = require('assert');
var path = require('path');

delete globalThis.URLSearchParams;
require(path.join(__dirname, '..', 'url-polyfill.js'));
var PolyfillURLSearchParams = globalThis.URLSearchParams;

function entries(input) {
  var params = new PolyfillURLSearchParams(input);
  var list = [];
  params.forEach(function(value, name) {
    list.push([name, value]);
  });
  return list;
}

// A stray or malformed percent escape stays as literal text (no URIError).
assert.strictEqual(new PolyfillURLSearchParams('a=100%').get('a'), '100%');
assert.deepStrictEqual(entries('a=%zz&b=1'), [['a', '%zz'], ['b', '1']]);
assert.strictEqual(new PolyfillURLSearchParams('a=%').get('a'), '%');

// Malformed UTF-8 percent escapes decode to U+FFFD, valid ones decode normally.
assert.strictEqual(new PolyfillURLSearchParams('a=%E2%82').get('a'), '\uFFFD');
assert.strictEqual(new PolyfillURLSearchParams('a=%E2%82%AC').get('a'), '\u20AC');
assert.strictEqual(new PolyfillURLSearchParams('a=%F0%9F%98%80').get('a'), '\uD83D\uDE00');
assert.strictEqual(new PolyfillURLSearchParams('a=one+two').get('a'), 'one two');
assert.strictEqual(new PolyfillURLSearchParams('a=%2B').get('a'), '+');

// Empty segments between '&' are skipped.
assert.strictEqual(new PolyfillURLSearchParams('a=b&&&c=d').toString(), 'a=b&c=d');
assert.deepStrictEqual(entries('&&a&'), [['a', '']]);

console.log('test-search-params-parsing: all assertions passed');
