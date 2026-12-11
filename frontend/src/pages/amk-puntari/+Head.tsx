const description =
  "Vertaa AMK-tutkintojen opiskelijatyytyväisyyttä, opetuksen ja harjoittelun laatua, opintojen keskeyttämistä sekä opintojen hyötyä työelämässä.";

export function Head() {
  return (
    <>
      <meta content={description} name="description" />
      <link href="https://yhteishaku.app/amk-puntari/" rel="canonical" />
      <meta content="https://yhteishaku.app/amk-puntari/" property="og:url" />
      <meta content={description} property="og:description" />
    </>
  );
}
