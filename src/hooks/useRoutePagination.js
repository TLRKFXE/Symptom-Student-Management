import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import { getConfig } from "@/utils/configHelper";

function normalizePage(page) {
  const pageNumber = Number(page);
  if (!Number.isFinite(pageNumber) || pageNumber < 1) {
    return 1;
  }

  return Math.floor(pageNumber);
}

export function useRoutePagination(items, pageSizeConfig = getConfig("PAGE_SIZE")) {
  const route = useRoute();
  const router = useRouter();
  const pageSize = Number(pageSizeConfig) || 8;

  const currentPage = ref(normalizePage(route.query.page));

  const pageCount = computed(() => Math.ceil((items.value?.length || 0) / pageSize));

  const pagedItems = computed(() => {
    const start = (currentPage.value - 1) * pageSize;
    const end = currentPage.value * pageSize;
    return (items.value || []).slice(start, end);
  });

  watch(
    () => route.query.page,
    (nextRoutePage) => {
      const normalizedPage = normalizePage(nextRoutePage);
      if (normalizedPage !== currentPage.value) {
        currentPage.value = normalizedPage;
      }
    }
  );

  watch(
    () => pageCount.value,
    (nextPageCount) => {
      if (nextPageCount > 0 && currentPage.value > nextPageCount) {
        currentPage.value = nextPageCount;
      }
    }
  );

  watch(
    () => currentPage.value,
    (nextPage) => {
      const routePage = normalizePage(route.query.page);
      if (routePage === nextPage) {
        return;
      }

      router.push({ query: { ...route.query, page: nextPage } });
    },
    { immediate: true }
  );

  return {
    currentPage,
    pageCount,
    pageSize,
    pagedItems,
  };
}

