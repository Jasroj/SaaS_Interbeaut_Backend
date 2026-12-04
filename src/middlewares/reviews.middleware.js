// src/middlewares/reviews.middleware.js
const validate = require('./validate.middleware');
const reviewsSchema = require('../validators/reviews.schema');

module.exports = {
  validateCreateReview: validate({ body: reviewsSchema.create }),
  validateListReviews: validate({ query: reviewsSchema.list }),
  validateReviewId: validate({ params: reviewsSchema.byId }),
  validateUpdateReview: validate({ params: reviewsSchema.update, body: reviewsSchema.updateBody }),
  validateChangeReviewVisibility: validate({
    params: reviewsSchema.visibility,
    body: reviewsSchema.visibilityBody,
  }),
};
