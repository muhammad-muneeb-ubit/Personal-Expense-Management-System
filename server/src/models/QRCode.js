// 

const mongoose = require("mongoose");

const qrCodeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    title: {
      type: String,
      trim: true,
      default: "",
    },

    settings: {
      foregroundColor: {
        type: String,
        default: "#000000",
      },

      backgroundColor: {
        type: String,
        default: "#FFFFFF",
      },

      dotStyle: {
        type: String,
        default: "square",
        enum: [
          "square",
          "rounded",
          "dots",
          "extra-rounded",
          "classy",
          "classy-rounded",
        ],
      },

      cornerSquareStyle: {
        type: String,
        default: "square",
        enum: ["square", "extra-rounded", "dot"],
      },

      cornerDotStyle: {
        type: String,
        default: "square",
        enum: ["square", "dot"],
      },

      centerImageType: {
        type: String,
        default: "none",
        enum: ["none", "logo", "icon"],
      },

      centerIcon: {
        type: String,
        default: "",
      },

      logoName: {
        type: String,
        default: "",
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("QRCode", qrCodeSchema);