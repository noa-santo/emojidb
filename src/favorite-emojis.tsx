import { useEffect, useState } from "react";
import { Action, ActionPanel, Icon, List, showToast, Toast } from "@vicinae/api";
import { getFavorites, removeFavorite, FavoriteEmoji } from "./lib/favorites";

export default function FavoriteEmojis() {
  const [favorites, setFavorites] = useState<FavoriteEmoji[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getFavorites()
      .then(setFavorites)
      .finally(() => setIsLoading(false));
  }, []);

  async function handleRemove(emoji: string) {
    setFavorites(await removeFavorite(emoji));
    await showToast({ style: Toast.Style.Success, title: "Removed from favorites", message: emoji });
  }

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search your favorite emojis...">
      {favorites.length === 0 && !isLoading ? (
        <List.EmptyView
          icon={Icon.Star}
          title="No favorite emojis yet"
          description="Favorite emojis from the Search EmojiDB command to see them here"
        />
      ) : (
        favorites.map(({ emoji, query }) => (
          <List.Item
            key={emoji}
            title={emoji}
            subtitle={query}
            keywords={[query]}
            actions={
              <ActionPanel>
                <Action.CopyToClipboard title="Copy Emoji" content={emoji} icon={Icon.CopyClipboard} />
                <Action
                  title="Remove from Favorites"
                  icon={Icon.StarDisabled}
                  style={Action.Style.Destructive}
                  onAction={() => handleRemove(emoji)}
                />
              </ActionPanel>
            }
          />
        ))
      )}
    </List>
  );
}
