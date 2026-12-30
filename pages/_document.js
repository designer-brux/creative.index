import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="pt-br">
      <Head>
        {/* Fontes servidas pelo próprio site (ver @font-face em style.css) */}
        {[500, 600].map((w) => (
          <link
            key={w}
            rel="preload"
            href={`/fonts/general-sans-${w}.woff2`}
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ))}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
