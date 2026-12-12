import { Accordion, Flex, Heading, Link, List, Separator, Stack, Text } from "@chakra-ui/react";
import { Fragment } from "react";
import KoulutuksetCta from "@/components/KoulutuksetCta";
import LukiotCta from "@/components/LukiotCta";
import PistelaskuriCta from "@/components/PistelaskuriCta";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import { HAUT } from "@/pages/yhteishaku-2027/haut";

const SOURCE_URL = "https://opintopolku.fi/konfo/fi/sivu/hakuaikataulut";

export default function Yhteishaku2027Page() {
  return (
    <>
      <PageIntro
        description="Korkeakoulujen ja toisen asteen yhteishaun hakuaikataulut vuonna 2027."
        title="Yhteishaku 2027"
      />
      <PageContainer align="flex-start">
        <Stack gap={6} width="full">
          <Accordion.Root collapsible display="flex" flexDirection="column" gap={3} multiple width="full">
            {HAUT.map((haku) => (
              <Accordion.Item key={haku.title} value={haku.title}>
                <Heading as="h2" size="sm">
                  <Accordion.ItemTrigger py={4}>
                    <Text as="span" flex="1" fontSize="md" textAlign="start">
                      {haku.title}
                    </Text>
                    <Accordion.ItemIndicator />
                  </Accordion.ItemTrigger>
                </Heading>
                <Accordion.ItemContent>
                  <Accordion.ItemBody pb={6}>
                    <Stack gap={6}>
                      <Stack color="fg.muted" fontSize={{ base: "sm", md: "md" }} gap={2} maxW="65ch" textWrap="pretty">
                        <Text>{haku.description}</Text>
                        {haku.descriptionItems ? (
                          <List.Root gap={1} ps={5}>
                            {haku.descriptionItems.map((item) => (
                              <List.Item key={item}>{item}</List.Item>
                            ))}
                          </List.Root>
                        ) : null}
                      </Stack>
                      <Stack as="dl" gap={2}>
                        {haku.rows.map(([label, value], i) => (
                          <Fragment key={label}>
                            {i > 0 && <Separator />}
                            <Flex gap={2} justify="space-between">
                              <Text as="dt" color="fg.muted" fontSize={{ base: "sm", md: "md" }}>
                                {label}
                              </Text>
                              <Text
                                as="dd"
                                fontSize={{ base: "sm", md: "md" }}
                                fontVariantNumeric="tabular-nums"
                                fontWeight="semibold"
                                textAlign="end"
                              >
                                {value}
                              </Text>
                            </Flex>
                          </Fragment>
                        ))}
                      </Stack>
                      {haku.cta === "koulutukset" ? <KoulutuksetCta /> : null}
                      {haku.cta === "lukiot" ? (
                        <Stack direction={{ base: "column", md: "row" }} gap={3}>
                          <KoulutuksetCta toinenAste />
                          <LukiotCta />
                        </Stack>
                      ) : null}
                      {haku.cta === "pistelaskuri" ? <PistelaskuriCta /> : null}
                    </Stack>
                  </Accordion.ItemBody>
                </Accordion.ItemContent>
              </Accordion.Item>
            ))}
          </Accordion.Root>
          <Text color="fg.muted" fontSize="xs">
            Lähde:{" "}
            <Link href={SOURCE_URL} rel="noopener noreferrer" target="_blank" textDecoration="underline">
              Opintopolku.fi
            </Link>
          </Text>
        </Stack>
      </PageContainer>
    </>
  );
}
