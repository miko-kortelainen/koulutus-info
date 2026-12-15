import { Badge, Card, HStack, IconButton, Link, Separator, Stack, Text, VStack } from "@chakra-ui/react";
import { HiChevronDown, HiChevronUp, HiHeart, HiLocationMarker, HiOutlineHeart } from "react-icons/hi";
import useFavorites, { favoriteKey } from "@/hooks/useFavorites";
import { localizedText, programmeTitle } from "@/lib/localizedText";
import { slugify } from "@/lib/slug";
import { COLORS } from "@/theme";
import type { ToteutusEntry } from "@/types.gen";

interface SchoolCardProps {
  toteutus: ToteutusEntry & { sektori?: string };
  index?: number;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onSaved?: () => void;
}

export default function SchoolCard({ toteutus, index, onMoveUp, onMoveDown, onSaved }: SchoolCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(favoriteKey(toteutus));
  const toteutusURL = `https://opintopolku.fi/konfo/fi/toteutus/${toteutus.toteutusOid}`;
  const schoolName = localizedText(toteutus.oppilaitosNimi);
  const degreeName = programmeTitle(toteutus);

  const schoolBadge = (
    <Badge
      asChild
      bg="brand"
      color="brand.fg"
      fontWeight="semibold"
      letterSpacing="wide"
      maxW="full"
      mb={2}
      size={{ base: "sm", md: "lg" }}
      whiteSpace="normal"
      width="fit"
    >
      {toteutus.toinenAsteId ? (
        <span>
          <HiLocationMarker aria-hidden="true" /> {schoolName}
        </span>
      ) : (
        <a href={`/koulut/${slugify(schoolName)}/`}>
          <HiLocationMarker aria-hidden="true" /> {schoolName}
        </a>
      )}
    </Badge>
  );

  const isLukio = toteutus.sektori === "lk";
  const ala = toteutus.koulutusalat?.[0];
  const cutoffUrl = isLukio ? "/lukiot/" : ala ? `/pisterajat/${slugify(ala)}/` : null;

  const footer = (
    <HStack alignItems="center" justify="space-between">
      <VStack align="flex-start" gap={6}>
        {toteutus.toteutusOid ? (
          <Link
            fontSize="sm"
            href={toteutusURL}
            letterSpacing="wide"
            rel="noopener noreferrer"
            target="_blank"
            textDecoration="underline"
            textDecorationColor="fg.accent"
            textDecorationStyle="dotted"
          >
            Hae opintopolussa
          </Link>
        ) : null}
        {cutoffUrl ? (
          <Link
            fontSize="sm"
            href={cutoffUrl}
            letterSpacing="wide"
            textDecoration="underline"
            textDecorationColor="fg.accent"
            textDecorationStyle="dotted"
          >
            {isLukio ? "Katso lukioiden keskiarvorajat" : "Katso alan pisterajat"}
          </Link>
        ) : null}
      </VStack>
      <IconButton
        aria-label={favorited ? "Poista tallennetuista" : "Tallenna"}
        height="fit"
        onClick={() => {
          toggleFavorite(toteutus);
          if (!favorited) {
            window.sa_event?.("save_degree");
            onSaved?.();
          }
        }}
        size="xl"
        variant="ghost"
      >
        {favorited ? <HiHeart color={COLORS.accentFg} /> : <HiOutlineHeart />}
      </IconButton>
    </HStack>
  );

  return (
    <Card.Root
      as="li"
      borderColor={favorited ? "fg.accent" : undefined}
      size="md"
      style={
        index !== undefined
          ? { viewTransitionName: `oma-hakulista-${favoriteKey(toteutus).replaceAll(".", "-")}` }
          : undefined
      }
    >
      <Card.Header>
        <HStack justify="space-between">
          <Text fontSize="sm" fontWeight="semibold" mb={-2} textWrap="pretty">
            {index !== undefined ? `${index}. ` : null}
            {degreeName}
          </Text>
          {index !== undefined ? (
            <VStack gap={6} mr={1}>
              <IconButton
                aria-label="Siirrä ylöspäin"
                disabled={!onMoveUp}
                height="fit"
                onClick={onMoveUp}
                size="md"
                variant="ghost"
              >
                <HiChevronUp />
              </IconButton>
              <IconButton
                aria-label="Siirrä alaspäin"
                disabled={!onMoveDown}
                height="fit"
                onClick={onMoveDown}
                size="md"
                variant="ghost"
              >
                <HiChevronDown />
              </IconButton>
            </VStack>
          ) : null}
        </HStack>
      </Card.Header>
      <Card.Body>
        <Stack>
          {schoolBadge}
          <Separator />
          {footer}
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}
