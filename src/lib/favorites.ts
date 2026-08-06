import { LocalStorage } from "@vicinae/api";

const STORAGE_KEY = "favorite-emojis";

export interface FavoriteEmoji {
  emoji: string;
  query: string;
}

export async function getFavorites(): Promise<FavoriteEmoji[]> {
  const raw = await LocalStorage.getItem<string>(STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((entry) => (typeof entry === "string" ? { emoji: entry, query: "" } : entry))
      .filter(
        (entry): entry is FavoriteEmoji =>
          typeof entry === "object" &&
          entry !== null &&
          "emoji" in entry &&
          typeof entry.emoji === "string"
      );
  } catch {
    return [];
  }
}

async function persist(favorites: FavoriteEmoji[]): Promise<FavoriteEmoji[]> {
  await LocalStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  return favorites;
}

export async function addFavorite(item: FavoriteEmoji): Promise<FavoriteEmoji[]> {
  const favorites = await getFavorites();
  if (favorites.some((f) => f.emoji === item.emoji)) return favorites;
  return persist([item, ...favorites]);
}

export async function removeFavorite(emoji: string): Promise<FavoriteEmoji[]> {
  const favorites = await getFavorites();
  return persist(favorites.filter((f) => f.emoji !== emoji));
}
