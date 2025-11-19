// src/components/Footer.tsx
import React from "react";

export default function Footer(): React.ReactElement {
  const h = React.createElement;

  // asset path for the icon (42x42)
  const logoIconSrc = "/images/logo.svg"; // ensure this file exists in public/images or adjust path
  const socialSprite = "/images/sosmed.png";

  const wrapperStyle: React.CSSProperties = {
    background: "#ffffff",
    paddingTop: 32,
    paddingBottom: 40,
    borderTop: "1px solid rgba(15, 23, 42, 0.06)",
  };

  const containerStyle: React.CSSProperties = {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "0 16px",
    textAlign: "center",
  };

  // logo row: icon + word (text)
  const logoRowStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginBottom: 8,
  };

  const iconStyle: React.CSSProperties = {
    width: 42,
    height: 42,
    display: "block",
    objectFit: "contain",
  };

  // textual "Booky" area (visual size ~94x42)
  const logoWordTextStyle: React.CSSProperties = {
    width: 94,
    height: 42,
    lineHeight: "42px", // vertical center
    fontSize: 28, // tune this if you want exact visual size
    fontWeight: 700,
    color: "var(--brand-600,#0ea5e9)",
    textAlign: "left",
    display: "inline-block",
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    fontFamily: "Quicksand, Inter, ui-sans-serif, system-ui", // use project font stack
  };

  const taglineStyle: React.CSSProperties = {
    marginTop: 4,
    marginBottom: 12,
    color: "var(--neutral-600,#6b7280)",
    fontSize: 12,
    lineHeight: 1.6,
    maxWidth: 720,
    marginLeft: "auto",
    marginRight: "auto",
  };

  const followTextStyle: React.CSSProperties = {
    marginTop: 8,
    marginBottom: 12,
    fontSize: 14,
    color: "var(--neutral-700,#374151)",
    fontWeight: 500,
  };

  const socialImgStyle: React.CSSProperties = {
    width: 160,
    height: "auto",
    display: "inline-block",
    marginTop: 6,
  };

  // elements
  const logoIconEl = h("img", {
    src: logoIconSrc,
    alt: "Booky icon",
    style: iconStyle,
  });
  const logoWordEl = h("span", { style: logoWordTextStyle }, "Booky");

  return h(
    "footer",
    { style: wrapperStyle },
    h(
      "div",
      { style: containerStyle },
      // logo row (icon + text)
      h("div", { style: logoRowStyle }, logoIconEl, logoWordEl),

      // tagline as one paragraph
      h(
        "p",
        { style: taglineStyle },
        "Discover inspiring stories & timeless knowledge, ready to borrow anytime. Explore online or visit our nearest library branch."
      ),

      // follow text
      h("div", { style: followTextStyle }, "Follow on Social Media"),

      // social icons image (sprite)
      h(
        "div",
        null,
        h("img", {
          src: socialSprite,
          alt: "Social media icons",
          style: socialImgStyle,
        })
      )
    )
  );
}
