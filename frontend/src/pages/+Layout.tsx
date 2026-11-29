import { Box, Flex } from "@chakra-ui/react";
import { usePageContext } from "vike-react/usePageContext";
import Footer from "@/layout/Footer";
import Header from "@/layout/Header";

// Brand-colored side gutters around a page column: PageContainer's 60rem plus its 1.5rem side padding.
const GUTTER = "var(--chakra-colors-brand)";
const GUTTER_BACKGROUND = `linear-gradient(to right, ${GUTTER} calc(50% - 31.5rem), transparent 0 calc(50% + 31.5rem), ${GUTTER} 0)`;

export default function Layout({ children }: { children: React.ReactNode }) {
  // The landing page has its own full-width hero, so it gets no gutters.
  const hasGutters = usePageContext().urlPathname !== "/";

  return (
    <Flex
      bg="bg"
      bgImage={{ lg: hasGutters ? GUTTER_BACKGROUND : "none" }}
      color="fg"
      direction="column"
      minH="100svh"
    >
      <Header columned={hasGutters} />
      <Box as="main" display="flex" flex="1" flexDirection="column">
        {children}
      </Box>
      <Footer />
    </Flex>
  );
}
