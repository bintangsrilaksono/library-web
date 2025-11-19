// src/components/Hero.tsx
import React from "react";
import Card from "./ui/Card";

const HERO = {
  maxWidth: 1200,
  height: 441,
  padding: 48,
  bgGradient: "linear-gradient(180deg, #cfeEFF 0%, #eef7ff 45%, #ffffff 100%)",
  headingFontSize: "clamp(34px, 4.2vw, 64px)",
  headingLineHeight: 1.04,
  paragraphMaxWidth: 720,
};

export default function Hero(): React.ReactElement {
  const h = React.createElement;

  function imgProps(src: string, alt: string, style: Record<string, unknown>) {
    return {
      src,
      alt,

      className: "pointer-events-none",

      style: {
        display: "block",
        ...style,

        border: "1px solid rgba(0,0,0,0.06)",
        backgroundColor: "transparent",
      },
      onError: (e: Event) => {
        const t = e.target as HTMLImageElement | null;
        if (t) t.style.display = "none";
      },
    };
  }

  // decorative images (absolute)
  const leftChar = h(
    "img",
    imgProps("/images/wanita.png", "character left", {
      position: "absolute",
      top: 18,
      left: 18,
      width: 220,
      height: "auto",
      objectFit: "contain",
      zIndex: 40,
    })
  );
  const leftBook = h(
    "img",
    imgProps("/images/buku-kiri.png", "book left", {
      position: "absolute",
      bottom: 18,
      left: 36,
      width: 120,
      height: "auto",
      objectFit: "contain",
      zIndex: 40,
    })
  );
  const rightChar = h(
    "img",
    imgProps("/images/pria.png", "character right", {
      position: "absolute",
      top: 18,
      right: 18,
      width: 220,
      height: "auto",
      objectFit: "contain",
      zIndex: 40,
    })
  );
  const rightBook = h(
    "img",
    imgProps("/images/buku-kanan.png", "book right", {
      position: "absolute",
      bottom: 18,
      right: 36,
      width: 120,
      height: "auto",
      objectFit: "contain",
      zIndex: 40,
    })
  );

  // Paragraphs: two separate paragraphs, both centered
  const para1 = h(
    "p",
    {
      style: {
        margin: 0,
        display: "block",
        fontSize: HERO.headingFontSize,
        fontWeight: 800,
        lineHeight: HERO.headingLineHeight,
        color: "#0b1726",
        textAlign: "center",
      },
    },
    "Welcome to"
  );

  const para2 = h(
    "p",
    {
      style: {
        margin: 0,
        display: "block",
        fontSize: HERO.headingFontSize,
        fontWeight: 800,
        lineHeight: HERO.headingLineHeight,
        color: "#0b1726",
        textAlign: "center",
      },
    },
    "Booky"
  );

  const subParagraph = h("p", {
    style: {
      color: "#0f172a",
      opacity: 0.85,
      textAlign: "center",
      maxWidth: HERO.paragraphMaxWidth,
      marginTop: 12,
      marginLeft: "auto",
      marginRight: "auto",
      fontSize: "16px",
    },
  });

  // promo card: positioned absolut sehingga tidak mendorong teks center
  const promoCard = h("div", {
    style: {
      width: 260,
      height: 150,
      borderRadius: 12,
      background: "linear-gradient(180deg,#eaf4ff,#ffffff)",
      position: "absolute",
      right: 36,
      top: "50%",
      transform: "translateY(-50%)",
      zIndex: 30,
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6)",
    },
  });

  // contentBlock sekarang benar-benar centered (both axes)
  const contentBlock = h(
    "div",
    {
      style: {
        flex: 1,
        zIndex: 20,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center", // center horizontally
        textAlign: "center",
        paddingLeft: 80, // optional: give horizontal breathing room
        paddingRight: 80,
      },
    },
    para1,
    para2,
    subParagraph
  );

  // pager (below)
  const pager = h(
    "div",
    { style: { textAlign: "center", marginTop: 12 } },
    h("span", {
      style: {
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: 9999,
        marginRight: 8,
        backgroundColor: "var(--primary, #0b6cf6)",
      },
    }),
    h("span", {
      style: {
        display: "inline-block",
        width: 6,
        height: 6,
        borderRadius: 9999,
        marginRight: 8,
        backgroundColor: "#E6EEF8",
      },
    }),
    h("span", {
      style: {
        display: "inline-block",
        width: 6,
        height: 6,
        borderRadius: 9999,
        backgroundColor: "#E6EEF8",
      },
    })
  );

  // Card props: **overflow-visible** sehingga gambar absolut tidak terpotong
  const cardProps = {
    className: "mx-auto overflow-visible",
    style: {
      maxWidth: HERO.maxWidth,
      height: HERO.height,
      display: "flex",
      alignItems: "center",
      padding: HERO.padding,
      position: "relative",
      borderRadius: 12,
      background: HERO.bgGradient,
      boxShadow: "0 8px 30px rgba(12, 24, 40, 0.06)",
    } as Record<string, unknown>,
  };

  // assemble card children: absolute images first, then centered content, then promo absolute (promo already absolute)
  const cardChildren = h(
    React.Fragment,
    null,
    leftChar,
    leftBook,
    rightChar,
    rightBook,
    contentBlock,
    promoCard
  );

  return h(
    "section",
    { style: { marginTop: 24, marginBottom: 24 } },
    h(
      "div",
      { className: "site-container relative" },
      h(Card as unknown as React.ElementType, cardProps, cardChildren),
      pager
    )
  );
}
