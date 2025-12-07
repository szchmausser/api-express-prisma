import AppError from "../utils/AppError.js";

/**
 * Middleware Factory: Creates a middleware to validate a specific permission.
 * Usage: router.post('/', requirePermission('create_movies'), controller)
 *
 * LOGIC FLOW:
 * 1. Pre-requisite: `req.user` must exist (this middleware must run AFTER `protect`).
 * 2. Permissions Collection: We merge "Role-based permissions" and "Direct user permissions" into a single Set.
 * 3. Super Admin Bypass: 'admin' or 'super-admin' roles get automatic approval.
 * 4. Specific Check: Verify if the requested permission exists in the user's set.
 *
 * @param {string} requiredPermission - The name of the permission to check (e.g., 'create_movies')
 * @returns {Function} Express middleware function
 */
export const requirePermission = (requiredPermission) => {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        return next(new AppError("Unauthorized: No user found", 401));
      }

      if (!user.roles) {
        // This might happen if authMiddleware didn't eager load roles
        // For safety, deny.
        return next(
          new AppError("Access Denied: No role information available", 403)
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

      return next(
        new AppError(`Missing permission: ${requiredPermission}`, 403)
      );
    } catch (error) {
      console.error("RBAC Error:", error);
      return next(new AppError("Authorization failed", 500));
    }
  };
};
