/** Catalogue reads made by the server itself, for metadata and the site map. */
const api = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

async function read<T>(path: string, revalidate: number): Promise<T | null> {
  try {
    const response = await fetch(`${api}/api/v1${path}`, { next: { revalidate } });
    return response.ok ? (((await response.json()) as { data: T }).data ?? null) : null;
  } catch {
    // The pages still render, and say for themselves that the API cannot be reached.
    return null;
  }
}

export const publicResource = (id: string) =>
  read<{ name: string; description: string | null; photos: { url: string }[] }>(
    `/resources/${encodeURIComponent(id)}`,
    300,
  );

export const publicResources = () => read<{ id: string }[]>('/resources?per_page=50', 3600);
