import Script from "next/script";

/** Google Analytics 4 on the shop's pages (not the admin), when NEXT_PUBLIC_GA_ID is set (e.g. G-XXXXXXX). */
export function GoogleAnalytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID ?? "";
  if (!/^G-[A-Z0-9]+$/.test(id)) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
