import { ButtonGroup, Pagination as ChakraPagination, IconButton } from "@chakra-ui/react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";

interface PaginationProps {
  count: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  scrollToTop?: boolean;
}

export default function Pagination({ count, page, pageSize, onPageChange, scrollToTop = true }: PaginationProps) {
  const handlePageChange = (nextPage: number) => {
    if (scrollToTop) window.scrollTo({ top: 0, behavior: "auto" });
    onPageChange(nextPage);
  };

  return (
    <ChakraPagination.Root
      count={count}
      onPageChange={(e) => handlePageChange(e.page)}
      page={page}
      pageSize={pageSize}
      siblingCount={0}
      translations={{
        rootLabel: "Sivutus",
        prevTriggerLabel: "Edellinen sivu",
        nextTriggerLabel: "Seuraava sivu",
        itemLabel: ({ page, totalPages }) => `Sivu ${page}/${totalPages}`,
      }}
    >
      <ButtonGroup flexWrap="wrap" gap={{ base: 0, sm: 2 }} justifyContent="center" variant="ghost" width="100%">
        <ChakraPagination.PrevTrigger asChild>
          <IconButton variant="ghost">
            <HiChevronLeft />
          </IconButton>
        </ChakraPagination.PrevTrigger>
        <ChakraPagination.Items
          render={(page) => <IconButton variant={{ base: "ghost", _selected: "outline" }}>{page.value}</IconButton>}
        />
        <ChakraPagination.NextTrigger asChild>
          <IconButton variant="ghost">
            <HiChevronRight />
          </IconButton>
        </ChakraPagination.NextTrigger>
      </ButtonGroup>
    </ChakraPagination.Root>
  );
}
