import { Box, Flex, HStack, Image, Link, SimpleGrid, Text, VStack } from "@chakra-ui/react";

const FOOTER_LINKS = [
  ["Yhteishaku 2027", "/yhteishaku-2027/"],
  ["Todistusvalintalaskuri", "/todistusvalintalaskuri/"],
  ["Yhteishakulaskuri", "/yhteishakulaskuri/"],
  ["Pisterajat", "/pisterajat/"],
  ["YO-pisterajat", "/yo-pisterajat/"],
  ["Lukiot", "/lukiot/"],
  ["Toisen asteen koulutukset", "/koulutukset/toinen-aste/"],
  ["Korkeakoulujen koulutukset", "/koulutukset/"],
  ["AMK-puntari", "/amk-puntari/"],
  ["Polkuopinnot", "/polkuopinnot/"],
  ["Oppaat", "/oppaat/"],
  ["Ennakointi", "/ennakointi/"],
  ["Hakijaprofiili", "/hakijaprofiili/"],
  ["Koulut", "/koulut/"],
  ["Mediakortti", "/mediakortti/"],
  ["UKK", "/ukk/"],
  ["Anna palautetta", "/palaute/"],
  ["Tietosuojaseloste", "/tietosuojaseloste/"],
  ["opiskelija.app", "https://opiskelija.app/"],
] as const;

export default function Footer() {
  return (
    <Box
      as="footer"
      borderColor="border"
      borderTopWidth="1px"
      // Same width as the page column, so the top border stays out of the gutters.
      maxW="63rem"
      minH="8rem"
      mt={12}
      mx="auto"
      p={4}
      width="100%"
    >
      <Flex direction="column" gap={6} margin="0 auto" maxW="60rem">
        <VStack align="flex-start" gap={0}>
          <HStack gap={2}>
            <Image alt="" boxSize={6} src="/images/logo.webp" />
            <Text fontSize="lg" fontWeight="bold" letterSpacing="widest">
              yhteishaku
              <Text as="span" color="brand">
                .app
              </Text>
            </Text>
          </HStack>
          <Text color="fg.muted" fontSize="sm">
            Kouluun hakevan paras työkalu!
          </Text>
        </VStack>
        <SimpleGrid
          aria-label="Alatunnisteen navigointi"
          as="nav"
          columnGap={7}
          columns={{ base: 2, md: 4 }}
          // On desktop the links fill each column top to bottom, four per column.
          gridAutoFlow={{ md: "column" }}
          gridTemplateRows={{ md: "repeat(4, auto)" }}
          rowGap={{ base: 5, md: 3 }}
        >
          {FOOTER_LINKS.map(([label, href]) => (
            <Link color="fg.muted" fontSize="xs" href={href} key={href}>
              {label}
            </Link>
          ))}
        </SimpleGrid>
      </Flex>
    </Box>
  );
}
