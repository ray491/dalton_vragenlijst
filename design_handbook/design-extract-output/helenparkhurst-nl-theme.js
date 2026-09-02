// React Theme — extracted from https://www.helenparkhurst.nl/
// Compatible with: Chakra UI, Stitches, Vanilla Extract, or any CSS-in-JS

/**
 * TypeScript type definition for this theme:
 *
 * interface Theme {
 *   colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    foreground: string;
    neutral50: string;
    neutral100: string;
    neutral200: string;
    neutral300: string;
    neutral400: string;
    neutral500: string;
    neutral600: string;
 *   };
 *   fonts: {
    body: string;
    heading: string;
 *   };
 *   fontSizes: {
    '12': string;
    '13': string;
    '14': string;
    '16': string;
    '19': string;
    '32': string;
    '40': string;
 *   };
 *   space: {
    '4': string;
    '28': string;
    '36': string;
    '40': string;
    '50': string;
    '56': string;
    '60': string;
    '72': string;
    '112': string;
 *   };
 *   radii: {
    sm: string;
    xl: string;
    full: string;
 *   };
 *   shadows: {
    sm: string;
    lg: string;
 *   };
 *   states: {
 *     hover: { opacity: number };
 *     focus: { opacity: number };
 *     active: { opacity: number };
 *     disabled: { opacity: number };
 *   };
 * }
 */

export const theme = {
  "colors": {
    "primary": "#ff8f00",
    "secondary": "#4c40e4",
    "accent": "#b8de00",
    "background": "#ffffff",
    "foreground": "#000000",
    "neutral50": "#000000",
    "neutral100": "#3e4c59",
    "neutral200": "#edf2f7",
    "neutral300": "#f5f7fa",
    "neutral400": "#cbd2d9",
    "neutral500": "#323f4b",
    "neutral600": "#1f2933"
  },
  "fonts": {
    "body": "'Times New Roman', sans-serif",
    "heading": "'roboto-medium', sans-serif"
  },
  "fontSizes": {
    "12": "12px",
    "13": "13px",
    "14": "14px",
    "16": "16px",
    "19": "19px",
    "32": "32px",
    "40": "40px"
  },
  "space": {
    "4": "4px",
    "28": "28px",
    "36": "36px",
    "40": "40px",
    "50": "50px",
    "56": "56px",
    "60": "60px",
    "72": "72px",
    "112": "112px"
  },
  "radii": {
    "sm": "5px",
    "xl": "24px",
    "full": "50px"
  },
  "shadows": {
    "sm": "rgba(0, 0, 0, 0.2) 0px 0px 5px 0px",
    "lg": "rgba(0, 0, 0, 0.1) 0px 10px 20px 0px"
  },
  "states": {
    "hover": {
      "opacity": 0.08
    },
    "focus": {
      "opacity": 0.12
    },
    "active": {
      "opacity": 0.16
    },
    "disabled": {
      "opacity": 0.38
    }
  }
};

// MUI v5 theme
export const muiTheme = {
  "palette": {
    "primary": {
      "main": "#ff8f00",
      "light": "hsl(34, 100%, 65%)",
      "dark": "hsl(34, 100%, 35%)"
    },
    "secondary": {
      "main": "#4c40e4",
      "light": "hsl(244, 75%, 72%)",
      "dark": "hsl(244, 75%, 42%)"
    },
    "background": {
      "default": "#ffffff",
      "paper": "#4c40e4"
    },
    "text": {
      "primary": "#000000",
      "secondary": "#3e4c59"
    }
  },
  "typography": {
    "fontFamily": "'roboto-regular', sans-serif",
    "h1": {
      "fontSize": "32px",
      "fontWeight": "400",
      "lineHeight": "40px",
      "fontFamily": "'roboto-medium', sans-serif"
    },
    "body1": {
      "fontSize": "16px",
      "fontWeight": "400",
      "lineHeight": "normal"
    },
    "body2": {
      "fontSize": "13px",
      "fontWeight": "400",
      "lineHeight": "19.5px"
    }
  },
  "shape": {
    "borderRadius": 5
  },
  "shadows": [
    "rgba(0, 0, 0, 0) 0px 0px 0px 0px",
    "rgba(0, 0, 0, 0.2) 0px 0px 5px 0px",
    "rgba(0, 0, 0, 0.1) 0px 10px 20px 0px"
  ]
};

export default theme;
