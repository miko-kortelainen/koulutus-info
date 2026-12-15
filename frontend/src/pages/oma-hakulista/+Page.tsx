import { Stack, Text } from "@chakra-ui/react";
import { useCallback } from "react";
import { flushSync } from "react-dom";
import { HiOutlineHeart } from "react-icons/hi";
import SchoolCard from "@/components/SchoolCard";
import ShareButton from "@/components/ShareButton";
import useFavorites, { favoriteKey } from "@/hooks/useFavorites";
import PageContainer from "@/layout/PageContainer";
import PageIntro from "@/layout/PageIntro";
import { createHakulistaImageFile } from "@/pages/oma-hakulista/lib/hakulistaImage";

export default function SavedListPage() {
  const { favorites, moveFavorite } = useFavorites();
  const getShareFile = useCallback(() => createHakulistaImageFile(favorites), [favorites]);

  const move = (key: string, direction: -1 | 1) => {
    if (typeof document.startViewTransition !== "function") {
      moveFavorite(key, direction);
      return;
    }
    document.startViewTransition(() => flushSync(() => moveFavorite(key, direction)));
  };

  return (
    <>
      <PageIntro description="Yhteishaun hakusuunnitelmasi." title="Oma hakulista" />
      <PageContainer align="flex-start">
        {favorites.length === 0 ? (
          <Stack align="center" gap={1}>
            <Text color="fg.muted" fontSize="sm" letterSpacing="wide" textAlign="center">
              Ei vielä tallennettuja koulutuksia.
            </Text>
            <Text color="fg.muted" fontSize="sm" textAlign="center">
              Voit tallentaa koulutuksia painamalla koulutuskortin{" "}
              <HiOutlineHeart style={{ display: "inline", marginBottom: 3 }} />
              -kuvaketta.
            </Text>
          </Stack>
        ) : (
          <Stack align="flex-start" gap={4} width="100%">
            <Stack as="ul" direction="column" gap={4} listStyleType="none" width="100%">
              {favorites.map((t, i) => (
                <SchoolCard
                  index={i + 1}
                  key={favoriteKey(t)}
                  onMoveDown={i < favorites.length - 1 ? () => move(favoriteKey(t), 1) : undefined}
                  onMoveUp={i > 0 ? () => move(favoriteKey(t), -1) : undefined}
                  toteutus={t}
                />
              ))}
            </Stack>
            <ShareButton
              getShareFile={getShareFile}
              label="Jaa tämä hakulista"
              onShared={() => window.sa_event?.("share_hakulista")}
            />
          </Stack>
        )}

        {!favorites.some((item) => item.toinenAsteId) && (
          <Text color="fg.muted" fontSize="xs" lineHeight="tall" mt={2} textWrap="pretty">
            Voit hakea kussakin korkeakoulujen yhteishaussa korkeintaan{" "}
            <Text as="span" fontWeight="bold">
              kuuteen
            </Text>{" "}
            eri koulutukseen.
          </Text>
        )}
      </PageContainer>
    </>
  );
}
