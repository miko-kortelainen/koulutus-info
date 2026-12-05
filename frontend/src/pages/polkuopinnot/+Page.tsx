import { Accordion, Heading, Image, Link, Stack, Text } from "@chakra-ui/react";
import { HiOutlineExternalLink } from "react-icons/hi";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";

const steps = [
  [
    "Ilmoittaudu polkuopintoihin",
    "Valitse haluamasi alan polkuopinnot ja ilmoittaudu ammattikorkeakoulun ohjeiden mukaan.",
  ],
  ["Opiskele", "Suorita hakukohteen vaatimat opinnot annetussa ajassa avoimessa ammattikorkeakoulussa."],
  [
    "Hae tutkinto-opiskelijaksi",
    "Hae avoimen väylän erillishaussa. Valintakriteerit vaihtelevat ammattikorkeakouluittain.",
  ],
];

const questions = [
  {
    question: "Kuka voi hakea polkuopintoihin?",
    answer: (
      <>
        <Text>Moniin AMK-polkuopintoihin voit hakea aiemmasta koulutuksestasi riippumatta.</Text>
        <Text mt={2}>Joissakin koulutuksissa hakijalta edellytetään esimerkiksi</Text>
        <Stack as="ul" gap={1} listStyleType="disc" mt={2} pl={5}>
          <li>riittävää opetuskielen taitoa</li>
          <li>täysi-ikäisyyttä</li>
          <li>alan terveydentila- ja toimintakykyvaatimusten täyttämistä.</li>
        </Stack>
      </>
    ),
  },
  {
    question: "Kenelle polkuopinnot sopivat?",
    answer: (
      <>
        <Text>Polkuopinnot sopivat sinulle, jos</Text>
        <Stack as="ul" gap={1} listStyleType="disc" mt={2} pl={5}>
          <li>tähtäät tutkinto-opiskelijaksi</li>
          <li>haluat opiskella välivuonna</li>
          <li>haluat kokeilla alaa ennen tutkintoon sitoutumista.</li>
        </Stack>
      </>
    ),
  },
];

const schools = [
  {
    name: "Yrkeshögskolan Arcada",
    logo: "/images/schools/arcada.avif",
    url: "https://www.arcada.fi/sv/studera-pa-arcada/oppna-yrkeshogskolan/oppna-yh-leden-2026-2027",
    linkText: "Tutustu Arcadan väyläopintoihin",
    criteriaUrl: "https://www.arcada.fi/sv/studera-pa-arcada/oppna-yrkeshogskolan/oppna-yh-leden",
    criteriaText: "Katso Arcadan erillishaun valintakriteerit",
  },
  {
    name: "Centria-ammattikorkeakoulu",
    logo: "/images/schools/centria.avif",
    url: "https://net.centria.fi/koulutus/avoin-amk/polkuopinnot/",
    linkText: "Tutustu Centrian polkuopintoihin",
    criteriaUrl: "https://net.centria.fi/koulutus/tietoa-hakijalle/hakeminen-avoimen-opinnoilla/",
    criteriaText: "Katso Centrian erillishaun valintakriteerit",
  },
  {
    name: "Diakonia-ammattikorkeakoulu",
    logo: "/images/schools/diak.avif",
    url: "https://www.diak.fi/avoin-amk/polkuopinnot/",
    linkText: "Tutustu Diakin polkuopintoihin",
    criteriaUrl: "https://www.diak.fi/koulutus/hakeminen/muut-haut-tutkintoon/",
    criteriaText: "Katso Diakin erillishaun valintakriteerit",
  },
  {
    name: "Haaga-Helia ammattikorkeakoulu",
    logo: "/images/schools/haaga-helia.avif",
    url: "https://www.haaga-helia.fi/fi/avoin-amk/avoin-amk-koulutustarjonta#polut",
    linkText: "Tutustu Haaga-Helian polkuopintoihin",
    criteriaUrl: "https://www.haaga-helia.fi/fi/hae/avoimen-vaylan-haku",
    criteriaText: "Katso Haaga-Helian erillishaun valintakriteerit",
  },
  {
    name: "Humanistinen ammattikorkeakoulu (Humak)",
    logo: "/images/schools/humak.avif",
    url: "https://www.humak.fi/koulutus/avoin-amk/polkuopinnot/",
    linkText: "Tutustu Humakin polkuopintoihin",
    criteriaUrl: "https://www.humak.fi/hae-humakiin/avoimen-vaylan-erillishaku/",
    criteriaText: "Katso Humakin erillishaun valintakriteerit",
  },
  {
    name: "Hämeen ammattikorkeakoulu (HAMK)",
    logo: "/images/schools/hamk.avif",
    url: "https://www.hamk.fi/tule-opiskelemaan/jatko-opinnot-ja-osaamisen-kehittaminen/jatkuva-oppiminen/polkuopinnot/",
    linkText: "Tutustu HAMKin polkuopintoihin",
    criteriaUrl:
      "https://www.hamk.fi/tule-opiskelemaan/kuinka-haen-tai-ilmoittaudun-opintoihin/avointen-opintojen-erillishaku/",
    criteriaText: "Katso HAMKin erillishaun valintakriteerit",
  },
  {
    name: "Jyväskylän ammattikorkeakoulu (Jamk)",
    logo: "/images/schools/jamk.avif",
    url: "https://www.jamk.fi/fi/hae-opiskelemaan/avoin-ammattikorkeakoulu/tahtaa-amk-tutkintoon-avoimessa",
    linkText: "Tutustu Jamkin väyläopintoihin",
    criteriaUrl: "https://www.jamk.fi/fi/hae-opiskelemaan/hakeminen-jamkiin/avoimen-vaylan-erillishaku-kevaan-haku",
    criteriaText: "Katso Jamkin erillishaun valintakriteerit",
  },
  {
    name: "Kaakkois-Suomen ammattikorkeakoulu (Xamk)",
    logo: "/images/schools/xamk.avif",
    url: "https://pulse.xamk.fi/polkuopinnot/",
    linkText: "Tutustu Xamkin polkuopintoihin",
    criteriaUrl: "https://www.xamk.fi/koulutus/hakeminen/avoimen-vaylan-haku-syksy/",
    criteriaText: "Katso Xamkin erillishaun valintakriteerit",
  },
  {
    name: "Kajaanin ammattikorkeakoulu (KAMK)",
    logo: "/images/schools/kamk.avif",
    url: "https://kamk.fi/taydenna-osaamistasi/avoimesta-tutkintoon/polkuopinnot/",
    linkText: "Tutustu KAMKin polkuopintoihin",
    criteriaUrl: "https://kamk.fi/opiskele-tutkintoon/hae-kamkiin/erillishaku/",
    criteriaText: "Katso KAMKin erillishaun valintakriteerit",
  },
  {
    name: "Karelia-ammattikorkeakoulu",
    logo: "/images/schools/karelia.avif",
    url: "https://www.karelia.fi/polkuopinnot/",
    linkText: "Tutustu Karelian polkuopintoihin",
    criteriaUrl: "https://www.karelia.fi/avoimen-vayla-erillishaku/",
    criteriaText: "Katso Karelian erillishaun valintakriteerit",
  },
  {
    name: "LAB-ammattikorkeakoulu",
    logo: "/images/schools/lab.avif",
    url: "https://lab.fi/fi/koulutus/avoinamk/polkuopinnot/amk-polkuopinnot",
    linkText: "Tutustu LABin polkuopintoihin",
    criteriaUrl: "https://lab.fi/fi/koulutus/haku-ja-valinta/avoimen-vayla",
    criteriaText: "Katso LABin erillishaun valintakriteerit",
  },
  {
    name: "Lapin ammattikorkeakoulu",
    logo: "/images/schools/lapinamk.avif",
    url: "https://lapinamk.fi/koulutus/osaamisen-taydentaminen/avoin-amk/polkuopinnot-amk-tutkintoon/",
    linkText: "Tutustu Lapin AMK:n polkuopintoihin",
    criteriaUrl: "https://lapinamk.fi/koulutus/hakeminen-tutkinto-opiskelijaksi/avoimen-vayla/",
    criteriaText: "Katso Lapin AMK:n erillishaun valintakriteerit",
  },
  {
    name: "Laurea-ammattikorkeakoulu",
    logo: "/images/schools/laurea.avif",
    url: "https://www.laurea.fi/koulutus/avoin-ammattikorkeakoulu/vaihtoehtoiset-reitit-kohti-tutkintoa/polkuopinnot/amk-polkuopinnot/",
    linkText: "Tutustu Laurean polkuopintoihin",
    criteriaUrl: "https://www.laurea.fi/koulutus/hakeminen/erillishaut/erillishaku-avoimen-amkn-opintojen-perusteella/",
    criteriaText: "Katso Laurean erillishaun valintakriteerit",
  },
  {
    name: "Metropolia Ammattikorkeakoulu",
    logo: "/images/schools/metropolia.avif",
    url: "https://www.metropolia.fi/fi/opiskelu-metropoliassa/avoin-amk/amk-vaylaopinnot",
    linkText: "Tutustu Metropolian väyläopintoihin",
    criteriaUrl:
      "https://www.metropolia.fi/fi/opiskelu-metropoliassa/hakeminen/haku-metropolian-avoimen-amkn-opintojen-perusteella",
    criteriaText: "Katso Metropolian erillishaun valintakriteerit",
  },
  {
    name: "Yrkeshögskolan Novia",
    logo: "/images/schools/novia.avif",
    url: "https://www.novia.fi/utbildning/oppna-yh-och-fortbildning/ledstudier",
    linkText: "Tutustu Novian väyläopintoihin",
    criteriaUrl: "https://www.novia.fi/utbildning/ansokan/sok-med-oppna-yh-studier",
    criteriaText: "Katso Novian erillishaun valintakriteerit",
  },
  {
    name: "Oulun ammattikorkeakoulu (Oamk)",
    logo: "/images/schools/oamk.avif",
    url: "https://oamk.fi/koulutus/avoin-ammattikorkeakoulu/polkuopinnot/",
    linkText: "Tutustu Oamkin polkuopintoihin",
    criteriaUrl: "https://oamk.fi/koulutus/avoimesta-tutkinto-opiskelijaksi/",
    criteriaText: "Katso Oamkin erillishaun valintakriteerit",
  },
  {
    name: "Satakunnan ammattikorkeakoulu (SAMK)",
    logo: "/images/schools/samk.avif",
    url: "https://www.samk.fi/hae-opiskelemaan/avoin-amk/polkuopinnot/",
    linkText: "Tutustu SAMKin polkuopintoihin",
    criteriaUrl: "https://www.samk.fi/hae-opiskelemaan/hakeminen/erillishaku-aiempien-opintojen-perusteella/",
    criteriaText: "Katso SAMKin erillishaun valintakriteerit",
  },
  {
    name: "Savonia-ammattikorkeakoulu",
    logo: "/images/schools/savonia.avif",
    url: "https://www.savonia.fi/paivita-osaamistasi/jatkuva-oppiminen/avoin-amk-ja-avoin-yamk/polkuopinnot-amk-tutkintoon/",
    linkText: "Tutustu Savonian polkuopintoihin",
    criteriaUrl: "https://www.savonia.fi/opiskele-tutkinto/tutkinnot-ja-hakeminen/erillishaku-aiemmilla-opinnoilla/",
    criteriaText: "Katso Savonian erillishaun valintakriteerit",
  },
  {
    name: "Seinäjoen ammattikorkeakoulu (SEAMK)",
    logo: "/images/schools/seamk.avif",
    url: "https://www.seamk.fi/koulutus/avoin-amk/avoin-amk-polkuopinnot/",
    linkText: "Tutustu SEAMKin polkuopintoihin",
    criteriaUrl: "https://www.seamk.fi/hakeminen/hakuajat/erillishaku-seamkiin/",
    criteriaText: "Katso SEAMKin erillishaun valintakriteerit",
  },
  {
    name: "Tampereen ammattikorkeakoulu (TAMK)",
    logo: "/images/schools/tamk.avif",
    url: "https://www.tuni.fi/fi/tamk/avoin-amk/vaylaopinnot",
    linkText: "Tutustu TAMKin väyläopintoihin",
    criteriaUrl: "https://www.tuni.fi/fi/tamk/hae/avoin-vayla/haku-tutkinto-opiskelijaksi",
    criteriaText: "Katso TAMKin erillishaun valintakriteerit",
  },
  {
    name: "Turun ammattikorkeakoulu",
    logo: "/images/schools/turkuamk.avif",
    url: "https://www.turkuamk.fi/koulutus/hakijan-opas/hakuohjeet-polkuopinnot/",
    linkText: "Tutustu Turun AMK:n polkuopintoihin",
    criteriaUrl: "https://www.turkuamk.fi/koulutus/hakijan-opas/muut-haut-tutkintoon/haku-avoimen-amkn-opinnoilla/",
    criteriaText: "Katso Turun AMK:n erillishaun valintakriteerit",
  },
  {
    name: "Vaasan ammattikorkeakoulu (VAMK)",
    logo: "/images/schools/vamk.avif",
    url: "https://www.vamk.fi/hakijalle/jatkuva-oppiminen/polkuopinnot",
    linkText: "Tutustu VAMKin polkuopintoihin",
    criteriaUrl: "https://www.vamk.fi/hakijalle/hakeminen/erillishaku/erillishaku-avoimen-opinnoilla",
    criteriaText: "Katso VAMKin erillishaun valintakriteerit",
  },
];

export default function PolkuopinnotPage() {
  return (
    <>
      <PageIntro
        description="Vaihtoehtoinen reitti ammattikorkeakouluun tutkinto-opiskelijaksi."
        title="Polkuopinnot"
      />
      <PageContainer align="flex-start">
        <Stack as="section" gap={2}>
          <Heading as="h2">Mitä polkuopinnot ovat?</Heading>
          <Text fontSize={{ base: "sm", md: "md" }} textWrap="balance">
            Polkuopinnot (joissakin kouluissa väyläopinnot) ovat vaihtoehtoinen reitti ammattikorkeakouluun
            tutkinto-opiskelijaksi.
            <br />
            Suoritat ensin avoimessa ammattikorkeakoulussa hakukohteen vaatimat opinnot ja haet sitten opiskelupaikkaa
            niiden perusteella.
          </Text>
        </Stack>
        <Stack as="section" gap={5} mt={4}>
          <Heading as="h2">Polkuopinnoista tutkinto-opiskelijaksi</Heading>
          <Stack as="ol" gap={3} listStyleType="none" m={0} p={0}>
            {steps.map(([title, description], index) => (
              <Stack
                alignItems="center"
                as="li"
                bg="white"
                border="1px solid"
                borderColor="brand"
                borderRadius="lg"
                display="grid"
                gap={{ base: 2, md: 4 }}
                gridTemplateColumns="auto minmax(0, 1fr)"
                key={title}
                p={{ base: 3, md: 4 }}
              >
                <Text
                  aria-hidden="true"
                  as="span"
                  color="brand"
                  fontSize="2xl"
                  fontWeight="bold"
                  textAlign="center"
                  width="2rem"
                >
                  {index + 1}.
                </Text>
                <Stack gap={1}>
                  <Heading as="h3" overflowWrap="anywhere" size="md">
                    {title}
                  </Heading>
                  <Text fontSize={{ base: "xs", md: "sm" }} textWrap="balance">
                    {description}
                  </Text>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Stack>
        <Accordion.Root collapsible multiple>
          {questions.map(({ question, answer }) => (
            <Accordion.Item key={question} value={question}>
              <Heading as="h2" size="sm">
                <Accordion.ItemTrigger py={4}>
                  <Text as="span" flex="1" fontSize="md" textAlign="start">
                    {question}
                  </Text>
                  <Accordion.ItemIndicator />
                </Accordion.ItemTrigger>
              </Heading>
              <Accordion.ItemContent>
                <Accordion.ItemBody fontSize={{ base: "xs", md: "sm" }} textWrap="balance">
                  {answer}
                </Accordion.ItemBody>
              </Accordion.ItemContent>
            </Accordion.Item>
          ))}
        </Accordion.Root>
        <Stack as="section" gap={4} mt={4}>
          <Heading as="h2">Mitkä koulut tarjoavat polkuopintoja?</Heading>
          {schools.map((school) => (
            <Stack
              as="article"
              bg="white"
              border="1px solid"
              borderColor="brand"
              borderRadius="lg"
              gap={3}
              key={school.url}
              p={4}
            >
              <Stack align="center" direction="row" gap={3}>
                <Image
                  alt=""
                  aspectRatio={1}
                  borderRadius="md"
                  boxSize={{ base: 8, md: 10 }}
                  flexShrink={0}
                  loading="lazy"
                  objectFit="contain"
                  src={school.logo}
                />
                <Heading as="h3" size={{ base: "sm", md: "md" }}>
                  {school.name}
                </Heading>
              </Stack>
              <Link alignSelf="start" fontSize={{ base: "xs", md: "sm" }} href={school.url} textDecoration="underline">
                {school.linkText}
                <HiOutlineExternalLink aria-hidden="true" />
              </Link>
              <Link
                alignSelf="start"
                fontSize={{ base: "xs", md: "sm" }}
                href={school.criteriaUrl}
                textDecoration="underline"
              >
                {school.criteriaText}
                <HiOutlineExternalLink aria-hidden="true" />
              </Link>
            </Stack>
          ))}
        </Stack>
      </PageContainer>
    </>
  );
}
