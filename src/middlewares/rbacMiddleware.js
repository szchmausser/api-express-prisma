import { errorResponse } from "../utils/apiResponse.js";

/**
 * Middleware Factory: Creates a middleware to validate a specific permission.
 * Usage: router.post('/', requirePermission('create_movies'), controller)
 *
 * Logic:
 * 1. Checks if req.user exists (populated by authMiddleware).
 * 2. Collects all permissions from user's roles and direct permissions.
 * 3. Checks if the required permission is present.
 * 4. Allows access for 'super-admin' or 'admin' role automatically.
 *
 * @param {string} requiredPermission - The name of the permission to check (e.g., 'create_movies')
 * @returns {Function} Express middleware function
 */
export const requirePermission = (requiredPermission) => {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        return errorResponse(res, "Unauthorized: No user found", 401);
      }

      if (!user.roles) {
        // This might happen if authMiddleware didn't eager load roles
        // For safety, deny.
        return errorResponse(
          res,
          "Access Denied: No role information available",
          403
        );
      }

      // 1. Flatten permissions
      const userPermissions = new Set();
      const userRoles = new Set();

      // Collect role-based permissions
      if (user.roles) {
        user.roles.forEach((role) => {
          userRoles.add(role.name);
          if (role.permissions) {
            role.permissions.forEach((permission) => {
              userPermissions.add(permission.name);
            });
          }
        });
      }

      // Collect direct permissions
      if (user.permissions) {
        user.permissions.forEach((p) => userPermissions.add(p.name));
      }

      // 2. Super Admin Access
      // Simplifies testing and critical access.
      if (userRoles.has("admin") || userRoles.has("super-admin")) {
        return next();
      }

      // 3. Check specific permission
      if (userPermissions.has(requiredPermission)) {
        return next();
      }

      return errorResponse(
        res,
        `Missing permission: ${requiredPermission}`,
        403
      );
    } catch (error) {
      console.error("RBAC Error:", error);
      return errorResponse(res, "Authorization failed", 500);
    }
  };
};
