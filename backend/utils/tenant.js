/**
 * Mongoose plugin for everything that belongs to one user. A query that forgets to
 * name the owner throws instead of quietly reading or changing someone else's data,
 * so a mistake in a controller cannot become a leak.
 */
const OPERATIONS = [
  'find', 'findOne', 'countDocuments', 'distinct', 'findOneAndUpdate', 'findOneAndDelete', 'findOneAndReplace',
  'replaceOne', 'updateOne', 'updateMany', 'deleteOne', 'deleteMany',
];

const missingOwner = (model, operation) => new Error(`${model}.${operation} was called without a userID`);

const ownedByUser = (schema) => {
  schema.pre(OPERATIONS, { query: true, document: false }, function requireOwner() {
    if (!this.getFilter().userID) throw missingOwner(this.model.modelName, this.op);
  });
  schema.pre('aggregate', function requireOwner() {
    if (!this.pipeline()[0]?.$match?.userID) throw missingOwner(this.model().modelName, 'aggregate');
  });
};

module.exports = ownedByUser;
