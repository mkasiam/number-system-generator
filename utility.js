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
  return nums.slice(0, itemsWanted);
}

function getIndexedWord(words, index) {
  return numberSystemGenerator(words, index + 1)[index];
}

function getIndexNumber(words, word) {
  const baseLength = words.length || 0;
  const wordLength = word.length;
  const splitedWords = words.split("");
  let sum = 0;
  for (let i = wordLength - 1; i >= 0; i--) {
    const element = word[i];
    const number = splitedWords.indexOf(element);
    sum += number * Math.pow(baseLength, wordLength - i - 1);
  }
  return sum;
}
