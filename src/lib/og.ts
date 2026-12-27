import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';

const require = createRequire(import.meta.url);

const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;

const COLORS = {
  background: '#f7f2ed',
  ink: '#1a1a1a',
  text: '#2d2d2d',
  muted: '#6b6660',
  accent: '#2f5d3a',
  border: '#e4ddd4',
};

interface SatoriNode {
  type: string;
  props: Record<string, unknown>;
}

interface FontConfig {
  name: string;
  data: Buffer;
  weight: 400 | 600;
  style: 'normal';
}

let cachedFonts: FontConfig[] | null = null;

function loadFonts(): FontConfig[] {
  if (cachedFonts) {
    return cachedFonts;
  }

  const serifRegularPath = require.resolve(
    '@fontsource/source-serif-4/files/source-serif-4-latin-400-normal.woff2',
  );
  const serifSemiBoldPath = require.resolve(
    '@fontsource/source-serif-4/files/source-serif-4-latin-600-normal.woff2',
  );
  const monoRegularPath = require.resolve(
    '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',
  );
  const monoSemiBoldPath = require.resolve(
    '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2',
  );

  cachedFonts = [
    {
      name: 'Source Serif 4',
      data: readFileSync(serifRegularPath),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'Source Serif 4',
      data: readFileSync(serifSemiBoldPath),
      weight: 600,
      style: 'normal',
    },
    {
      name: 'JetBrains Mono',
      data: readFileSync(monoRegularPath),
      weight: 400,
      style: 'normal',
    },
    {
      name: 'JetBrains Mono',
      data: readFileSync(monoSemiBoldPath),
      weight: 600,
      style: 'normal',
    },
  ];

  return cachedFonts;
}

function buildStagIcon(size: number, strokeColor: string): SatoriNode {
  return {
    type: 'svg',
    props: {
      width: size,
      height: size,
      viewBox: '0 0 32 32',
      fill: 'none',
      children: [
        {
          type: 'g',
          props: {
            stroke: strokeColor,
            'stroke-width': '1.75',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
            children: [
              {
                type: 'path',
                props: {
                  d: 'M13.2 13.8 C11.5 11.5 8.5 9.8 6.8 6.8 C6 5.4 5.8 4.1 6.3 3',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M11.2 11.4 C11.6 9.6 12.1 8.4 13 7.5',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M8.6 9.3 C6.9 9 5.3 8.8 4 7.8',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M7.2 7.2 C8.5 6.2 9.4 5.1 9.8 3.8',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M18.8 13.8 C20.5 11.5 23.5 9.8 25.2 6.8 C26 5.4 26.2 4.1 25.7 3',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M20.8 11.4 C20.4 9.6 19.9 8.4 19 7.5',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M23.4 9.3 C25.1 9 26.7 8.8 28 7.8',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M24.8 7.2 C23.5 6.2 22.6 5.1 22.2 3.8',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M12.2 15.2 C9.6 14.3 7.4 14.8 6.6 16.2 C8.1 17.4 10.2 17.4 12.1 16.9',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M19.8 15.2 C22.4 14.3 24.6 14.8 25.4 16.2 C23.9 17.4 21.8 17.4 19.9 16.9',
                },
              },
              {
                type: 'path',
                props: {
                  d: 'M12.6 14.4 Q16 13.4 19.4 14.4 L19.8 18.6 C19.3 21.4 17.9 24.2 17 26.4 Q16 27.6 15 26.4 C14.1 24.2 12.7 21.4 12.2 18.6 Z',
                },
              },
            ],
          },
        },
        {
          type: 'circle',
          props: {
            cx: '16',
            cy: '25.2',
            r: '1.15',
            fill: strokeColor,
          },
        },
      ],
    },
  };
}

export interface OgCardOptions {
  title: string;
  description: string;
  footerLeft: string;
  footerRight?: string;
  isHome?: boolean;
}

export async function renderOgPng(options: OgCardOptions): Promise<Uint8Array> {
  const {
    title,
    description,
    footerLeft,
    footerRight = 'tejush1998.github.io',
    isHome = false,
  } = options;

  const titleFontSize = isHome ? 72 : title.length > 62 ? 50 : 58;
  const descriptionFontSize = isHome ? 30 : 26;

  const cardTree: SatoriNode = {
    type: 'div',
    props: {
      style: {
        width: `${CARD_WIDTH}px`,
        height: `${CARD_HEIGHT}px`,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: COLORS.background,
        fontFamily: 'Source Serif 4',
      },
      children: [
        {
          type: 'div',
          props: {
            style: {
              width: '100%',
              height: '10px',
              backgroundColor: COLORS.accent,
              flexShrink: 0,
            },
          },
        },
        {
          type: 'div',
          props: {
            style: {
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              paddingTop: '48px',
              paddingRight: '68px',
              paddingBottom: '48px',
              paddingLeft: '68px',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                        },
                        children: [
                          buildStagIcon(36, COLORS.accent),
                          {
                            type: 'span',
                            props: {
                              style: {
                                fontFamily: 'JetBrains Mono',
                                fontSize: '26px',
                                fontWeight: 600,
                                color: COLORS.ink,
                                letterSpacing: '-0.01em',
                              },
                              children: 'tejush',
                            },
                          },
                        ],
                      },
                    },
                    {
                      type: 'span',
                      props: {
                        style: {
                          fontFamily: 'JetBrains Mono',
                          fontSize: '20px',
                          fontWeight: 400,
                          color: COLORS.muted,
                        },
                        children: footerRight,
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '22px',
                    width: '100%',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Source Serif 4',
                          fontSize: `${titleFontSize}px`,
                          fontWeight: 600,
                          lineHeight: 1.18,
                          letterSpacing: '-0.02em',
                          color: COLORS.ink,
                        },
                        children: title,
                      },
                    },
                    {
                      type: 'div',
                      props: {
                        style: {
                          fontFamily: 'Source Serif 4',
                          fontSize: `${descriptionFontSize}px`,
                          fontWeight: 400,
                          lineHeight: 1.45,
                          color: COLORS.muted,
                          maxWidth: '980px',
                        },
                        children: description,
                      },
                    },
                  ],
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    paddingTop: '24px',
                    borderTop: `1px solid ${COLORS.border}`,
                    fontFamily: 'JetBrains Mono',
                    fontSize: '20px',
                    color: COLORS.muted,
                  },
                  children: [
                    {
                      type: 'span',
                      props: {
                        children: footerLeft,
                      },
                    },
                    {
                      type: 'span',
                      props: {
                        style: {
                          color: COLORS.accent,
                        },
                        children: '@blessedm98',
                      },
                    },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  };

  const svgMarkup = await satori(cardTree as never, {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts: loadFonts(),
  });

  const resvg = new Resvg(svgMarkup, {
    fitTo: {
      mode: 'width',
      value: CARD_WIDTH,
    },
  });

  return resvg.render().asPng();
}
