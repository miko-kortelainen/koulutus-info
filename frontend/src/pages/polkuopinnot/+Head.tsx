const description =
  "Mitä polkuopinnot ovat? Tutustu avoimen ammattikorkeakoulun polkuopintoihin ja siihen, miten voit hakea niiden perusteella tutkinto-opiskelijaksi.";
const url = "https://yhteishaku.app/polkuopinnot/";

export function Head() {
  return (
    <>
      <meta content={description} name="description" />
      <link href={url} rel="canonical" />
      <meta content={url} property="og:url" />
      <meta content={description} property="og:description" />
    </>
  );
}
