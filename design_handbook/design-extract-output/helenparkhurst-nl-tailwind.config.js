/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
    colors: {
        primary: {
            '50': 'hsl(34, 100%, 97%)',
            '100': 'hsl(34, 100%, 94%)',
            '200': 'hsl(34, 100%, 86%)',
            '300': 'hsl(34, 100%, 76%)',
            '400': 'hsl(34, 100%, 64%)',
            '500': 'hsl(34, 100%, 50%)',
            '600': 'hsl(34, 100%, 40%)',
            '700': 'hsl(34, 100%, 32%)',
            '800': 'hsl(34, 100%, 24%)',
            '900': 'hsl(34, 100%, 16%)',
            '950': 'hsl(34, 100%, 10%)',
            DEFAULT: '#ff8f00'
        },
        secondary: {
            '50': 'hsl(244, 75%, 97%)',
            '100': 'hsl(244, 75%, 94%)',
            '200': 'hsl(244, 75%, 86%)',
            '300': 'hsl(244, 75%, 76%)',
            '400': 'hsl(244, 75%, 64%)',
            '500': 'hsl(244, 75%, 50%)',
            '600': 'hsl(244, 75%, 40%)',
            '700': 'hsl(244, 75%, 32%)',
            '800': 'hsl(244, 75%, 24%)',
            '900': 'hsl(244, 75%, 16%)',
            '950': 'hsl(244, 75%, 10%)',
            DEFAULT: '#4c40e4'
        },
        accent: {
            '50': 'hsl(70, 100%, 97%)',
            '100': 'hsl(70, 100%, 94%)',
            '200': 'hsl(70, 100%, 86%)',
            '300': 'hsl(70, 100%, 76%)',
            '400': 'hsl(70, 100%, 64%)',
            '500': 'hsl(70, 100%, 50%)',
            '600': 'hsl(70, 100%, 40%)',
            '700': 'hsl(70, 100%, 32%)',
            '800': 'hsl(70, 100%, 24%)',
            '900': 'hsl(70, 100%, 16%)',
            '950': 'hsl(70, 100%, 10%)',
            DEFAULT: '#b8de00'
        },
        'neutral-50': '#000000',
        'neutral-100': '#3e4c59',
        'neutral-200': '#edf2f7',
        'neutral-300': '#f5f7fa',
        'neutral-400': '#cbd2d9',
        'neutral-500': '#323f4b',
        'neutral-600': '#1f2933',
        background: '#ffffff',
        foreground: '#000000'
    },
    fontFamily: {
        body: [
            'Times New Roman',
            'sans-serif'
        ],
        heading: [
            'roboto-medium',
            'sans-serif'
        ]
    },
    fontSize: {
        '12': [
            '12px',
            {
                lineHeight: '12px'
            }
        ],
        '13': [
            '13px',
            {
                lineHeight: '19.5px'
            }
        ],
        '14': [
            '14px',
            {
                lineHeight: '28px'
            }
        ],
        '16': [
            '16px',
            {
                lineHeight: 'normal'
            }
        ],
        '19': [
            '19px',
            {
                lineHeight: '23.75px'
            }
        ],
        '32': [
            '32px',
            {
                lineHeight: '40px'
            }
        ],
        '40': [
            '40px',
            {
                lineHeight: '50px'
            }
        ]
    },
    spacing: {
        '2': '4px',
        '14': '28px',
        '18': '36px',
        '20': '40px',
        '25': '50px',
        '28': '56px',
        '30': '60px',
        '36': '72px',
        '56': '112px'
    },
    borderRadius: {
        sm: '5px',
        xl: '24px',
        full: '50px'
    },
    boxShadow: {
        sm: 'rgba(0, 0, 0, 0.2) 0px 0px 5px 0px',
        lg: 'rgba(0, 0, 0, 0.1) 0px 10px 20px 0px'
    },
    screens: {
        xs: '320px',
        sm: '421px',
        lg: '1024px',
        xl: '1280px'
    },
    transitionDuration: {
        '100': '0.1s',
        '150': '0.15s',
        '250': '0.25s',
        '500': '0.5s',
        '1000': '1s'
    },
    transitionTimingFunction: {
        default: 'ease'
    },
    container: {
        center: true,
        padding: '0px'
    },
    maxWidth: {
        container: '100%'
    }
},
  },
};
