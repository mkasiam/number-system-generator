function numberSystemGenerator(words, itemsWanted) {
  const digits = words.split("");
  const nums = [];
  const n = Math.ceil(itemsWanted / digits.length);

  for (let i = 0; i < n; i++) {
    let temp = "";
    temp = digits[i] ?? nums[i];

    for (let j = 0; j < digits.length; j++) {
      nums.push(`${temp}${digits[j]}`);
    }
  }
  return nums;
}

function getIndexedWord(words, index) {
  return numberSystemGenerator(words, index + 1)[index];
}

function getIndexNumber(words, word) {
  const wordLength = word.length || 0;
  const itemsWanted = Math.pow(words.length, wordLength);
  const nums = numberSystemGenerator(words, itemsWanted);
  return nums.findIndex((item) => item === word);
}

