const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { authenticate } = require("../middleware/auth");
const { passport, oauthProviders } = require("../config/passport");
const authController = require("../controllers/authController");
const authService = require("../services/authService");

const router = express.Router();

router.post(
  "/register",
  asyncHandler(authController.register)
);

router.post(
  "/login",
  asyncHandler(authController.login)
);

router.get(
  "/me",
  authenticate,
  asyncHandler(authController.me)
);

function createOAuthRoutes(provider, scope = ["email", "profile"]) {
  router.get(`/${provider}`, (req, res, next) => {
    if (!oauthProviders[provider]?.()) {
      return res.status(503).json({
        message: `${provider} login is not configured on this server`,
      });
    }

    return passport.authenticate(provider, {
      scope,
      session: false,
    })(req, res, next);
  });

  router.get(`/${provider}/callback`, (req, res, next) => {
    if (!oauthProviders[provider]?.()) {
      return res.redirect(authService.buildRedirectWithError(`${provider} login is currently unavailable`));
    }

    return passport.authenticate(provider, { session: false }, (error, user) => {
      if (error || !user) {
        return res.redirect(authService.buildRedirectWithError(error?.message || `Unable to authenticate with ${provider}`));
      }

      return res.redirect(authService.buildRedirectWithToken(user));
    })(req, res, next);
  });
}

createOAuthRoutes("google", ["email", "profile"]);
createOAuthRoutes("facebook", ["email"]);
createOAuthRoutes("discord", ["identify", "email"]);

module.exports = router;
