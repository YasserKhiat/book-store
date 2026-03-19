const crypto = require("crypto");
const passport = require("passport");
const { Strategy: GoogleStrategy } = require("passport-google-oauth20");
const { Strategy: FacebookStrategy } = require("passport-facebook");
const { Strategy: DiscordStrategy } = require("passport-discord");
const Client = require("../models/Client");

const backendBaseUrl = process.env.BACKEND_URL || "http://localhost:4000";

function hasProviderCredentials(provider) {
  if (provider === "google") {
    return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
  }

  if (provider === "facebook") {
    return Boolean(process.env.FACEBOOK_CLIENT_ID?.trim() && process.env.FACEBOOK_CLIENT_SECRET?.trim());
  }

  if (provider === "discord") {
    return Boolean(process.env.DISCORD_CLIENT_ID?.trim() && process.env.DISCORD_CLIENT_SECRET?.trim());
  }

  return false;
}

function pickAvatar(profile) {
  if (profile?.avatar) {
    return String(profile.avatar).trim();
  }

  if (!profile) {
    return "";
  }

  if (Array.isArray(profile.photos) && profile.photos[0]?.value) {
    return profile.photos[0].value;
  }

  return "";
}

function pickEmail(profile, providerName) {
  const directEmail = profile?.email;

  if (directEmail) {
    return String(directEmail).toLowerCase().trim();
  }

  if (profile && Array.isArray(profile.emails) && profile.emails[0]?.value) {
    return String(profile.emails[0].value).toLowerCase().trim();
  }

  if (providerName === "discord" && profile?.id) {
    return `${String(profile.id).trim()}@discord.local`;
  }

  return "";
}

function pickUsername(profile) {
  return String(profile?.username || profile?.global_name || profile?.displayName || "").trim();
}

function pickName(profile) {
  const givenName = profile?.name?.givenName || profile?.displayName || "Reader";
  const familyName = profile?.name?.familyName || "User";

  return {
    fName: String(givenName).trim() || "Reader",
    lName: String(familyName).trim() || "User",
  };
}

async function upsertOAuthUser(providerName, profile) {
  const email = pickEmail(profile, providerName);

  if (!email) {
    throw new Error("Unable to determine an account identifier from social profile.");
  }

  const providerId = String(profile.id || "");
  const avatar = pickAvatar(profile);
  const username = pickUsername(profile);
  const names = pickName(profile);

  let user = await Client.findOne({ email });

  if (!user) {
    const randomPassword = crypto.randomBytes(24).toString("hex");

    user = await Client.create({
      fName: names.fName,
      lName: names.lName,
      email,
      username,
      password: randomPassword,
      role: "client",
      oauthProvider: providerName,
      oauthId: providerId,
      avatar,
    });

    return user;
  }

  let changed = false;

  if (!user.oauthProvider) {
    user.oauthProvider = providerName;
    changed = true;
  }

  if (!user.oauthId) {
    user.oauthId = providerId;
    changed = true;
  }

  if (avatar && user.avatar !== avatar) {
    user.avatar = avatar;
    changed = true;
  }

  if (username && user.username !== username) {
    user.username = username;
    changed = true;
  }

  if (changed) {
    await user.save();
  }

  return user;
}

function configureGoogleStrategy() {
  if (!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)) {
    return false;
  }

  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || `${backendBaseUrl}/auth/google/callback`,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const user = await upsertOAuthUser("google", profile);
          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  return true;
}

function configureFacebookStrategy() {
  if (!(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET)) {
    return false;
  }

  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_CLIENT_ID,
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
        callbackURL: process.env.FACEBOOK_CALLBACK_URL || `${backendBaseUrl}/auth/facebook/callback`,
        profileFields: ["id", "displayName", "emails", "name", "picture.type(large)"],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const user = await upsertOAuthUser("facebook", profile);
          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  return true;
}

function configureDiscordStrategy() {
  if (!(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET)) {
    return false;
  }

  passport.use(
    new DiscordStrategy(
      {
        clientID: process.env.DISCORD_CLIENT_ID,
        clientSecret: process.env.DISCORD_CLIENT_SECRET,
        callbackURL: process.env.DISCORD_CALLBACK_URL || `${backendBaseUrl}/auth/discord/callback`,
        scope: ["identify", "email"],
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const user = await upsertOAuthUser("discord", profile);
          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  return true;
}

passport.serializeUser((user, done) => {
  done(null, user._id.toString());
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await Client.findById(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});

configureGoogleStrategy();
configureFacebookStrategy();
configureDiscordStrategy();

const oauthProviders = {
  google: () => hasProviderCredentials("google"),
  facebook: () => hasProviderCredentials("facebook"),
  discord: () => hasProviderCredentials("discord"),
};

module.exports = {
  passport,
  oauthProviders,
};
