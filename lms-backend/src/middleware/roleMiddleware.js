const {
  isGlobalAdministrator,
  resolveRequestLocation,
  roleLocations,
  validateReferencedLocations,
} = require('../shared/branch-access.helper');

const roleMiddleware = (allowedRoles) => {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Ju lutemi hyni për të përdorur këtë burim.',
      });
    }

    // Global administrators may perform actions explicitly enabled for the
    // administrator role. Mutations still require a concrete branch and pass
    // the same cross-branch reference validation as branch-scoped roles.
    if (roles.includes('administrator') && isGlobalAdministrator(req.user)) {
      try {
        const requestedLocationId = await resolveRequestLocation(req);
        if (req.method !== 'GET' && !requestedLocationId) {
          return res.status(422).json({
            success: false,
            message: 'location_id është i detyrueshëm për veprimet e degës.',
          });
        }
        if (requestedLocationId && !await validateReferencedLocations(req, requestedLocationId)) {
          return res.status(422).json({
            success: false,
            message: 'Regjistrimet e referuara duhet t’i përkasin së njëjtës degë.',
          });
        }
        req.branchAccess = {
          global: true,
          locationId: requestedLocationId,
          locationIds: [],
        };
        return next();
      } catch (error) {
        return next(error);
      }
    }

    const locationIds = roleLocations(
      req.user,
      roles.filter((role) => role !== 'administrator')
    );

    if (locationIds.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Nuk keni leje për ta kryer këtë veprim.',
      });
    }

    try {
      const requestedLocationId = await resolveRequestLocation(req);

      // Branch lists must explicitly select a branch. This prevents an
      // unscoped query from leaking records belonging to other branches.
      const isCollectionRead =
        req.method === 'GET' &&
        (!req.params || Object.keys(req.params).length === 0);

      if (!requestedLocationId && isCollectionRead) {
        return res.status(422).json({
          success: false,
          message: 'location_id është i detyrueshëm për kërkesat e degës.',
        });
      }

      if (!requestedLocationId || !locationIds.includes(requestedLocationId)) {
        return res.status(403).json({
          success: false,
          message: 'Nuk keni leje për këtë degë.',
        });
      }

      const referencesMatch = await validateReferencedLocations(
        req,
        requestedLocationId
      );
      if (!referencesMatch) {
        return res.status(422).json({
          success: false,
          message: 'Regjistrimet e referuara duhet t’i përkasin së njëjtës degë.',
        });
      }

      req.branchAccess = {
        global: false,
        locationId: requestedLocationId,
        locationIds,
      };
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = roleMiddleware;
