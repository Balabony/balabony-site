/** @type {import('next').NextConfig} */
const nextConfig = {
  // 10.12.2026: озвучені твори (public/audio, 200+ МБ) потрапляли в збірку
  // функцій: api/generate-cover читає файли через process.cwd() + public,
  // і трасувальник Next додавав усю папку public. Функція перевищила ліміт
  // 250 МБ (257,85 МБ) — збірка впала. Аудіо віддається як статика і з
  // жодної функції не читається, тому з трасування його виключено.
  outputFileTracingExcludes: {
    '/*': ['./public/audio/**/*'],
  },
  images: {
    // 04.09.2026: ліміт Image Optimization на Hobby вичерпано — 5000 з 5000.
    // Vercel перестав обробляти зображення, і всі картинки, яких немає
    // в кеші, падали в заглушку. unoptimized вимикає обробку: браузер
    // тягне файл напряму з storriss.com або Supabase, без трансформацій
    // і без витрати ліміту.
    //
    // Наслідок: картинки важчі, бо не конвертуються у WebP і не
    // масштабуються під ширину екрана. Це свідомий обмін — краще важка
    // картинка, ніж її відсутність.
    //
    // Прибрати можна буде після одного з двох:
    //   — переходу на Vercel Pro (10 000 трансформацій замість 5 000);
    //   — перенесення зображень у Supabase Storage, де є власна
    //     трансформація, що не витрачає ліміт Vercel.
    unoptimized: true,

    // Тільки WebP. Раніше стояло ['image/avif', 'image/webp'] — і кожна
    // картинка перетворювалася двічі: окремо в AVIF, окремо у WebP.
    // Це подвоювало витрату ліміту трансформацій.
    formats: ['image/webp'],

    // Явний перелік розмірів. Без нього Next бере свої типові вісім
    // deviceSizes і вісім imageSizes — до шістнадцяти варіантів на одну
    // картинку. Тут лишені тільки потрібні ширини з огляду на sizes
    // у компонентах: 60px, 96px, 320px, 360px, 400px і 100vw на
    // мобільному, з урахуванням екранів 2x.
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 128, 256, 384],

    // Одна якість. Кожне інше значення quality — окрема трансформація.
    qualities: [75],

    // Тридцять днів кешу перетвореної картинки.
    minimumCacheTTL: 2592000,

    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'swwzsrtbfjsdsmpgfpsk.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'balabony.com',
        pathname: '/covers-author/**',
      },
      {
        protocol: 'https',
        hostname: 'www.balabony.com',
        pathname: '/covers-author/**',
      },
      {
        protocol: 'https',
        hostname: 'storriss.com',
      },
      {
        protocol: 'https',
        hostname: 'www.storriss.com',
      },
    ],
  },
  // Спадок старих посилань: чотири серії «Тиші» (tysha-s1e02/16/19/24)
  // Google досі стукає за адресою /stories/tysha-s1eNN, хоча в коді вони
  // давно живуть на /tysha/. У Search Console це чотири з тридцяти однієї
  // помилки «Не знайдено (404)». Постійний редирект передає вагу старої
  // адреси новій — на відміну від простого 404.
  async redirects() {
    return [
      // 18.09.2026: старі адреси творів із звіту Search Console «Не знайдено (404)».
      // Твори живі, змінили лише адресу — постійний редирект передає вагу новій.
      // Решта 404 з того звіту свідомі (відкликані згоди), їх НЕ перенаправляти.
      { source: '/stories/chi-prihodit-svyatij-mikolaj-do-studentiv11', destination: '/stories/chi-prihodit-svyatij-mikolaj-do-studentiv', permanent: true },
      { source: '/stories/pomichnik-boga', destination: '/stories/pomichnik-boga333', permanent: true },
      { source: '/stories/slipe-kohannya', destination: '/stories/slipe-kohannya892', permanent: true },
      { source: '/stories/usinovlennya2', destination: '/stories/usinovlennya', permanent: true },
      // 01.11.2026: дублікати (однаковий текст двічі); лишаємо опубліковану версію, копію — в чернетки.
      { source: '/stories/chornij-den-z-biloyu-oznakoyu', destination: '/stories/chornij-den-z-biloyu-oznakoyu8923', permanent: true },
      { source: '/stories/dity-ne-vynuvati', destination: '/stories/diti-ne-vinuvati', permanent: true },
      { source: '/stories/dobryy-znak', destination: '/stories/dobrij-znak', permanent: true },
      { source: '/stories/ne-svataj-u-susidiv-divku', destination: '/stories/ne-svataj-divki-v-susidiv', permanent: true },
      { source: '/stories/shasliva-naperekir-batkam', destination: '/stories/shasliva-naperekir-batkam953', permanent: true },
      { source: '/stories/troyanda-chi-budyak', destination: '/stories/troyanda-chi-budyak2', permanent: true },
      { source: '/stories/ya-bachu', destination: '/stories/ya-bachu333', permanent: true },
      // 18.09.2026: у дописах Facebook посилання злипалося з наступним словом
      // («balabony.com/konkursyПитання», «…/konkursyБажаємо») — люди з Facebook
      // потрапляли на 404. Будь-який «хвіст», приклеєний до /konkursy без
      // скісної риски, ведемо на сторінку конкурсів. /konkursy/podaty не чіпає.
      {
        source: '/konkursy:tail([^/]+)',
        destination: '/konkursy',
        permanent: false,
      },
      // Гороскоп переїхав 18.09.2026 на адресу з пошуковим ключем.
      // 20.09.2026: RSS шукають за звичними адресами — ведемо на загальний фід.
      { source: '/rss.xml', destination: '/feed.xml', permanent: true },
      { source: '/rss', destination: '/feed.xml', permanent: true },
      { source: '/feed', destination: '/feed.xml', permanent: true },
      {
        source: '/pysmennytskyi-horoskop',
        destination: '/znaky-zodiaku',
        permanent: true,
      },
      {
        source: '/stories/:slug(tysha-s1e\\d+)',
        destination: '/tysha/:slug',
        permanent: true,
      },
      // Розділ казок перейменовано 16.09.2026 («Казки на ніч» — виміряний
      // попит 10–100 тис./міс проти нуля в старої назви). Стара адреса вже
      // проіндексована й стоїть у sitemap, тому постійний редирект: він
      // передає новій сторінці вагу старої, на відміну від 404.
      {
        source: '/stories/zhanr/kazka',
        destination: '/stories/zhanr/kazky-na-nich',
        permanent: true,
      },
      // Три розділи перейменовано 17.09.2026 за виміром попиту (див. коментарі
      // в lib/genres.ts). Старі адреси проіндексовані й стоять у sitemap —
      // постійний редирект передає новій сторінці вагу старої.
      {
        source: '/stories/zhanr/detektyv',
        destination: '/stories/zhanr/ukrainski-detektyvy',
        permanent: true,
      },
      {
        source: '/stories/zhanr/drama',
        destination: '/stories/zhanr/sumni-istorii',
        permanent: true,
      },
      {
        source: '/stories/zhanr/dytiachi-opovidannia',
        destination: '/stories/zhanr/opovidannia-dlia-ditei',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      // 01.11.2026: заголовки безпеки для всіх сторінок. HSTS уже дає Vercel.
      // CSP навмисно лише frame-ancestors: повна політика зламала б GA, Supabase і LiqPay.
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
        ],
      },
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico|woff|woff2|mp3|mp4)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ]
  },
}
export default nextConfig
