/** Account and category names for transactions. They have to belong to the same user as well. */
const transactionRefs = (userID) => [
  { path: 'accountID', select: 'accountName', match: { userID } },
  { path: 'categoryID', select: 'categoryName categoryType icon color isEssential isFallback', match: { userID } },
];

module.exports = transactionRefs;
