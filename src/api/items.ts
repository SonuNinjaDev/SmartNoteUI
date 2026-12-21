import { request } from "./client";

export interface Item {
  id: string;
  text: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export function fetchItems(): Promise<Item[]> {
  return request<Item[]>("/items");
}

export function createItem(text: string): Promise<Item> {
  return request<Item>("/items", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export function updateItem(
  id: string,
  payload: { text?: string; completed?: boolean }
): Promise<Item> {
  return request<Item>(`/items/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function removeItem(id: string): Promise<void> {
  return request<void>(`/items/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function clearAllItems(): Promise<{ deleted: number }> {
  return request<{ deleted: number }>("/items", {
    method: "DELETE",
  });
}
