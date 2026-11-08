import type { ToolId } from '@/data/protocols';

/** Central route builders so screens and search never hand-assemble paths. */
export const routes = {
  protocol: (id: string) => ({ pathname: '/protocol/[id]', params: { id } }) as const,
  calculator: (entry?: string) => ({ pathname: '/calculator', params: entry ? { entry } : {} }) as const,
  hospitals: (focus?: string) => ({ pathname: '/hospitals', params: focus ? { focus } : {} }) as const,
  tool: (id: ToolId) => {
    switch (id) {
      case 'dsi':
        return { pathname: '/tools/dsi', params: {} } as const;
      case 'stroke':
        return { pathname: '/tools/stroke', params: {} } as const;
      case 'drip':
        return { pathname: '/tools/drip', params: {} } as const;
      case 'adult-trauma':
      case 'peds-trauma':
      case 'sepsis':
        return { pathname: '/tools/score/[card]', params: { card: id } } as const;
    }
  },
};

export type AppHref =
  | ReturnType<typeof routes.protocol>
  | ReturnType<typeof routes.calculator>
  | ReturnType<typeof routes.hospitals>
  | ReturnType<typeof routes.tool>;
