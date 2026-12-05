import { Heading, Stack, Text } from "@chakra-ui/react";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";

const steps = [
  ["Hae polkuopintoihin", "Valitse haluamasi ala avoimen ammattikorkeakoulun tarjonnasta."],
  ["Suorita opinnot", "Kerrytä hakukohteen vaatima määrä opintopisteitä polkuopinnoissa."],
  ["Hae erillishaussa", "Hae tutkinto-opiskelijaksi avoimen väylän kautta."],
  [
    "Jatka tutkinto-opiskelijana",
    "Kun saat opiskelupaikan ja otat sen vastaan, tutkintoon kuuluvat polkuopintosi hyväksiluetaan osaksi tutkintoasi.",
  ],
];

export default function PolkuopinnotPage() {
  return (
    <>
      <PageIntro
        description="Polkuopinnoissa voit suorittaa tutkintoon kuuluvia opintoja avoimessa ammattikorkeakoulussa."
        title="Polkuopinnot"
      />
      <PageContainer align="flex-start">
        <Stack as="section" gap={2}>
          <Heading as="h2">Mitä polkuopinnot ovat?</Heading>
          <Text>
            Polkuopinnot ovat vaihtoehtoinen tapa hakea ammattikorkeakouluun tutkinto-opiskelijaksi.
            <br />
            Suoritat ensin avoimessa ammattikorkeakoulussa hakukohteen vaatimat opinnot ja haet sitten opiskelupaikkaa
            niiden perusteella.
            <br />
            Myös yliopistoon voi hakea avoimen väylän kautta avoimessa yliopistossa suoritettujen opintojen perusteella.
          </Text>
        </Stack>
        <Stack as="section" gap={5} mt={4}>
          <Heading as="h2">Polkuopinnoista tutkinto-opiskelijaksi</Heading>
          <Stack as="ol" gap={3} listStyleType="none" m={0} p={0}>
            {steps.map(([title, description], index) => (
              <Stack
                as="li"
                key={title}
                display="grid"
                gridTemplateColumns="auto minmax(0, 1fr)"
                alignItems="center"
                gap={{ base: 2, md: 4 }}
                bg="bg.panel"
                border="1px solid"
                borderColor="brand"
                borderRadius="lg"
                p={{ base: 3, md: 4 }}
              >
                <Text as="span" aria-hidden="true" width="2rem" textAlign="center" color="brand" fontSize="2xl" fontWeight="bold">
                  {index + 1}.
                </Text>
                <Stack gap={1}>
                  <Heading as="h3" size="md" overflowWrap="anywhere">{title}</Heading>
                  <Text fontSize="sm">{description}</Text>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </PageContainer>
    </>
  );
}
