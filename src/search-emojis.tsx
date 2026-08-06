import { useEffect, useMemo, useRef, useState } from "react";
import { Action, ActionPanel, Icon, List, showToast, Toast } from "@vicinae/api";
import { searchEmojiDb } from "./lib/emojidb";
import { addFavorite, getFavorites, removeFavorite, FavoriteEmoji } from "./lib/favorites";

const DEBOUNCE_MS = 350;

export default function SearchEmojis() {
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [favorites, setFavorites] = useState<FavoriteEmoji[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    getFavorites().then(setFavorites);
  }, []);

  useEffect(() => {
    const query = searchText.trim();
    if (!query) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const timer = setTimeout(async () => {
      try {
        const found = await searchEmojiDb(query, abortController.signal);
        if (!abortController.signal.aborted) {
          setResults(found);
        }
      } catch (error: any) {
        if (error.name === "AbortError") return;
        if (!abortController.signal.aborted) {
          setResults([]);
          await showToast({
            style: Toast.Style.Failure,
            title: "Search failed",
            message: error instanceof Error ? error.message : String(error),
          });
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      abortController.abort();
    };
  }, [searchText]);

  const favoriteSet = useMemo(() => new Set(favorites.map((f) => f.emoji)), [favorites]);

  async function toggleFavorite(emoji: string, query: string) {
    if (favoriteSet.has(emoji)) {
      setFavorites(await removeFavorite(emoji));
      await showToast({ style: Toast.Style.Success, title: "Removed from favorites", message: emoji });
    } else {
      setFavorites(await addFavorite({ emoji, query }));
      await showToast({ style: Toast.Style.Success, title: "Added to favorites", message: emoji });
    }
  }

  const trimmedQuery = searchText.trim();

  return (
    <List
      searchBarPlaceholder="Search emojidb.org, e.g. 'blush', 'cat', 'nod'..."
      isLoading={isLoading}
      onSearchTextChange={setSearchText}
      throttle
    >
      {trimmedQuery.length === 0 ? (
        <List.EmptyView icon={Icon.MagnifyingGlass} title="Type a search term to look up emojis on emojidb.org" />
      ) : results.length === 0 && !isLoading ? (
        <List.EmptyView
          icon={Icon.XMarkCircle}
          title="No emojis found"
          description={`No results for "${trimmedQuery}"`}
        />
      ) : (
        results.map((emoji) => {
          const favorited = favoriteSet.has(emoji);
          return (
            <List.Item
              key={emoji}
              title={emoji}
              accessories={favorited ? [{ icon: Icon.Star, tooltip: "Favorited" }] : []}
              actions={
                <ActionPanel>
                  <Action.CopyToClipboard title="Copy Emoji" content={emoji} icon={Icon.CopyClipboard} />
                  <Action
                    title={favorited ? "Remove from Favorites" : "Add to Favorites"}
                    icon={favorited ? Icon.StarDisabled : Icon.Star}
                    onAction={() => toggleFavorite(emoji, trimmedQuery)}
                  />
                </ActionPanel>
              }
            />
          );
        })
      )}
    </List>
  );
}
