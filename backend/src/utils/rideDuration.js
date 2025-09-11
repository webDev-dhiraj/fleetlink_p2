module.exports = function getRideDuration(from, to) {
  return Math.abs(parseInt(to) - parseInt(from)) % 24;
};