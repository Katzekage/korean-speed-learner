/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pitch': '#050505',
        'card': '#111111',
        'text': '#EAEAEA',
        'accent': '#00ff99',
      },
      fontFamily: {
        'ko': ['Noto Sans KR', 'Pretendard', 'sans-serif'],
      },
      fontSize: {
        'korean-lg': '64px',
        'korean-md': '48px',
      },
    },
  },
  plugins: [],
};
