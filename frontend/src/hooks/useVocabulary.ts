import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  vocabularyService,
  type CreateWordData,
  type UpdateWordData,
  type CreateExampleData,
  type UpdateExampleData,
} from "@/services/vocabulary.service";
import {
  isWordInPersistedSession,
  replaceWordInPersistedSession,
} from "@/lib/studySession";
import type {
  Word,
  WordFilters,
  WordExample,
  LearningModule,
  PaginatedWords,
} from "@/types";

export function useWords(
  filters: WordFilters,
  options?: { enabled?: boolean },
) {
  return useQuery<PaginatedWords, Error>({
    queryKey: ["words", filters],
    queryFn: () => vocabularyService.getWords(filters),
    enabled: options?.enabled ?? true,
  });
}

export function useWord(id: string) {
  return useQuery<Word, Error>({
    queryKey: ["words", id],
    queryFn: () => vocabularyService.getWord(id),
    enabled: Boolean(id),
  });
}

export function useModules() {
  return useQuery<LearningModule[], Error>({
    queryKey: ["modules"],
    queryFn: () => vocabularyService.getModules(),
  });
}

export function useCreateWord() {
  const queryClient = useQueryClient();

  return useMutation<Word, Error, CreateWordData>({
    mutationFn: (data) => vocabularyService.createWord(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["words"] });
    },
  });
}

/**
 * After a word's content changes, refresh everything that shows it. An
 * unfinished daily session keeps its own copy of each card, so that copy is
 * updated too; returning this promise from `onSuccess` makes the mutation wait
 * for it, and the card is already right when the editor goes back.
 */
function useRefreshWordViews() {
  const queryClient = useQueryClient();
  return async (wordId: string) => {
    queryClient.invalidateQueries({ queryKey: ["words"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["stats"] });
    if (!isWordInPersistedSession(wordId)) return;
    try {
      replaceWordInPersistedSession(await vocabularyService.getWord(wordId));
    } catch (e) {
      // The edit itself is saved; only the resumed card stays outdated.
      console.error("refresh word in study session failed", e);
    }
  };
}

export function useUpdateWord() {
  const refresh = useRefreshWordViews();

  return useMutation<Word, Error, { id: string; data: UpdateWordData }>({
    mutationFn: ({ id, data }) => vocabularyService.updateWord(id, data),
    onSuccess: (_word, { id }) => refresh(id),
  });
}

export function useDeleteWord() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => vocabularyService.deleteWord(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["words"] });
    },
  });
}

export function useAddExample() {
  const refresh = useRefreshWordViews();
  return useMutation<
    WordExample,
    Error,
    { wordId: string; data: CreateExampleData }
  >({
    mutationFn: ({ wordId, data }) =>
      vocabularyService.addExample(wordId, data),
    onSuccess: (_example, { wordId }) => refresh(wordId),
  });
}

export function useDeleteExample() {
  const refresh = useRefreshWordViews();
  return useMutation<void, Error, { wordId: string; exampleId: string }>({
    mutationFn: ({ wordId, exampleId }) =>
      vocabularyService.deleteExample(wordId, exampleId),
    onSuccess: (_result, { wordId }) => refresh(wordId),
  });
}

export function useUpdateExample() {
  const refresh = useRefreshWordViews();
  return useMutation<
    WordExample,
    Error,
    { wordId: string; exampleId: string; data: UpdateExampleData }
  >({
    mutationFn: ({ wordId, exampleId, data }) =>
      vocabularyService.updateExample(wordId, exampleId, data),
    onSuccess: (_example, { wordId }) => refresh(wordId),
  });
}
