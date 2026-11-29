import { Box, CloseButton, Drawer, HStack, IconButton, Image, Link, Portal, Stack, Text } from "@chakra-ui/react";
import {
                                                                                                HiMenu,
  HiOutlineAcademicCap,
  HiOutlineChatAlt2,
  HiOutlineHeart,
  HiOutlineQuestionMarkCircle,
  HiOutlineUserGroup,
} from "react-icons/hi";
import { COLORS } from "@/theme";

const links = [
  { href: "/hakijalle/", label: "hakijalle", description: "Työkalut ja tiedot hakijalle", icon: HiOutlineAcademicCap },
  { href: "/opolle/", label: "opinto-ohjaajille", description: "Materiaalit opinto-ohjaajille", icon: HiOutlineUserGroup },
  {
    href: "/oma-hakulista/",
    label: "oma hakulista",
    description: "Katso tallentamasi koulutukset",
    icon: HiOutlineHeart,
  },
  { href: "/ukk/", label: "ukk", description: "Usein kysytyt kysymykset", icon: HiOutlineQuestionMarkCircle },
  { href: "/palaute/", label: "palaute", description: "Anna palautetta tai kehitysehdotus", icon: HiOutlineChatAlt2 },
];

/** Locked bar height so page gradients can pull up under the transparent nav. */
export const HEADER_HEIGHT = "3.5rem";

export default function Header({ columned = false }: { columned?: boolean }) {
  return (
    <Box as="header" bg="transparent" height={HEADER_HEIGHT} position="relative" zIndex={1}>
      {/* Kept inside the page column: the brand-colored ".app" would disappear on the brand-colored gutters. */}
      <HStack gap={2} height="100%" justifyContent="space-between" maxW={columned ? "63rem" : undefined} mx="auto" px={2}>
        <Link
          _hover={{ textDecoration: "none" }}
          alignItems="center"
          display="flex"
          fontWeight="bold"
          gap={2}
          href="/"
          letterSpacing="widest"
          ml={3}
        >
          <Image alt="" boxSize={6} src="/images/logo.webp" />
          <Text as="span" fontSize="md">
            yhteishaku
            <Text as="span" color="brand">
              .app
            </Text>
          </Text>
        </Link>

        <Drawer.Root placement="end" size={{ base: "full", md: "xs" }}>
          <Drawer.Trigger asChild>
            <IconButton _hover={{ bg: "transparent" }} aria-label="avaa navigointi" size="xl" variant="ghost">
              <HiMenu />
            </IconButton>
          </Drawer.Trigger>
          <Portal>
            <Drawer.Backdrop />
            <Drawer.Positioner>
              <Drawer.Content bg="bg">
                <Drawer.Header>
                  <Drawer.Title fontWeight="bold" letterSpacing="widest">
                    yhteishaku
                    <Text as="span" color="brand">
                      .app
                    </Text>
                  </Drawer.Title>
                </Drawer.Header>
                <Drawer.Body pb={{ base: 10, md: 4 }}>
                  <Box aria-label="Päänavigointi" as="nav">
                    <Stack as="ul" fontSize="xl" gap={{ base: 8, md: 10 }} listStyleType="none">
                      {links.map(({ href, label, description, icon: Icon }) => (
                        <Box as="li" key={href}>
                          {/* ActionTrigger closes the drawer on click; vike client routing keeps the layout mounted */}
                          <Drawer.ActionTrigger asChild>
                            <Link display="block" href={href}>
                              <HStack gap={2}>
                                <Icon color={COLORS.accentFg} size="1rem" />
                                <Text as="span">{label}</Text>
                              </HStack>
                              <Text
                                color="fg.muted"
                                fontSize="sm"
                                textDecor="underline"
                                textDecorationColor="fg.accent"
                                textDecorationStyle="dotted"
                                textDecorationThickness={2}
                              >
                                {description}
                              </Text>
                            </Link>
                          </Drawer.ActionTrigger>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                </Drawer.Body>
                <Drawer.CloseTrigger asChild>
                  <CloseButton aria-label="sulje navigointi" size="xl" />
                </Drawer.CloseTrigger>
              </Drawer.Content>
            </Drawer.Positioner>
          </Portal>
        </Drawer.Root>
      </HStack>
    </Box>
  );
}
