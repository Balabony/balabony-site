// Блок добровільної підтримки на головній: святкові банери, що змінюються.
import SupportBanner from './components/SupportBanner'

export default function SupportBlock() {
  return (
    <section aria-label="Підтримайте Балабонів" style={{ maxWidth: 1100, margin: '0 auto', padding: '8px 20px 18px' }}>
      <SupportBanner />
    </section>
  )
}
