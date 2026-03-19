const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const clientSchema = new mongoose.Schema(
  {
    fName: {
      type: String,
      required: true,
      trim: true,
    },
    lName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    username: {
      type: String,
      default: "",
      trim: true,
    },
    address: {
      type: String,
      default: "",
      trim: true,
    },
    tel: {
      type: String,
      default: "",
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    oauthProvider: {
      type: String,
      enum: ["google", "facebook", "discord", ""],
      default: "",
      trim: true,
    },
    oauthId: {
      type: String,
      default: "",
      trim: true,
    },
    avatar: {
      type: String,
      default: "",
      trim: true,
    },
    role: {
      type: String,
      enum: ["admin", "client"],
      default: "client",
      required: true,
    },
  },
  { timestamps: true }
);

clientSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

clientSchema.statics.hashPassword = async function hashPassword(password) {
  return bcrypt.hash(password, 10);
};

clientSchema.pre("save", async function hashUserPassword() {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await this.constructor.hashPassword(this.password);
});

clientSchema.set("toJSON", {
  transform(_doc, ret) {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model("Client", clientSchema);
