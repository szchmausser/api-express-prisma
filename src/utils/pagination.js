/**
 * Standardizes pagination parameters from the request query.
 * Defaults to page 1 and limit 10.
 *
 * @param {Object} req - Express request object
 * @returns {Object} - { skip, take, page, limit } for Prisma
 */
export const getPaginationParams = (req) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(req.query.limit) || 10)); // Cap limit at 100
  const skip = (page - 1) * limit;

  return { skip, take: limit, page, limit };
};

/**
 * Standardizes the paginated response structure.
 *
 * @param {Array} data - The array of records
 * @param {number} totalCount - Total number of records (before pagination)
 * @param {number} page - Current page number
 * @param {number} limit - Items per page
 * @returns {Object} - Formatted response object
 */
export const getPaginationResult = (data, totalCount, page, limit) => {
  const lastPage = Math.ceil(totalCount / limit);

  return {
    data,
    meta: {
      total: totalCount,
      per_page: limit,
      current_page: page,
      last_page: lastPage,
      prev_page: page > 1 ? page - 1 : null,
      next_page: page < lastPage ? page + 1 : null,
    },
  };
};
