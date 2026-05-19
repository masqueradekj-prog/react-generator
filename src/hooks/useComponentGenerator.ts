import { useState, useCallback, useEffect } from 'react';
import type { GeneratedComponent, Provider } from '../types';

interface UseComponentGeneratorReturn {
  components: GeneratedComponent[];
  isLoading: boolean;
  error: string | null;
  streamingCode: string;
  generate: (prompt: string, apiKey: string | undefined, provider: Provider) => Promise<void>;
  removeComponent: (id: string) => void;
  clearAll: () => void;
  importComponents: (incoming: GeneratedComponent[]) => void;
}

const STORAGE_KEY = 'rcg-components';

function loadFromStorage(): GeneratedComponent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map((c: GeneratedComponent & { createdAt: string }) => ({
      ...c,
      createdAt: new Date(c.createdAt),
    }));
  } catch {
    return [];
  }
}

export function useComponentGenerator(): UseComponentGeneratorReturn {
  const [components, setComponents] = useState<GeneratedComponent[]>(loadFromStorage);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamingCode, setStreamingCode] = useState<string>('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(components));
  }, [components]);

  const generate = useCallback(async (prompt: string, apiKey: string | undefined, provider: Provider) => {
    setIsLoading(true);
    setError(null);
    setStreamingCode('');

    try {
      const res = await fetch('/api/generate/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, ...(apiKey && { apiKey }), provider }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to generate component');
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6).trim();
            if (!jsonStr) continue;

            try {
              const data = JSON.parse(jsonStr) as {
                text?: string;
                done?: boolean;
                finalCode?: string;
                error?: string;
              };

              if (data.error) {
                throw new Error(data.error);
              }

              if (!data.done) {
                setStreamingCode((prev) => prev + (data.text || ''));
              } else {
                // Streaming complete - save the component with finalCode
                if (data.finalCode) {
                  const newComponent: GeneratedComponent = {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    prompt,
                    code: data.finalCode,
                    createdAt: new Date(),
                  };
                  setComponents((prev) => [newComponent, ...prev]);
                }
                setStreamingCode('');
              }
            } catch (e) {
              // Skip unparseable lines
            }
          }
        }
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      setStreamingCode('');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const removeComponent = useCallback((id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setComponents([]);
  }, []);

  const importComponents = useCallback((incoming: GeneratedComponent[]) => {
    setComponents((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      const deduped = incoming.filter((c) => !existingIds.has(c.id));
      return [...deduped, ...prev];
    });
  }, []);

  return { components, isLoading, error, streamingCode, generate, removeComponent, clearAll, importComponents };
}
