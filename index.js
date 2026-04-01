'use strict';

const x = 1;

function greet() {
  console.log('hello'); // eslint-disable-line no-console
}

module.exports = { x, greet };

if (require.main === module) {
  greet();
}
