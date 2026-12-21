// Позначка грантодавця uCare (програми uCare Empowerment та Victory Hubs 2026 Rise, погоджено 21.12.2026):
// банер і речення разом скрізь, де з'являється проєкт.
// Замініть /images/ucare-logo.png на офіційний банер, коли його буде передано.

export const UCARE_SENTENCE =
  'Цей проєкт реалізовано за підтримки uCare в межах програм uCare Empowerment та Victory Hubs 2026 Rise.'

export default function UcareNote({ marginTop = 28 }: { marginTop?: number }) {
  return (
    <div
      style={{
        marginTop,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        flexWrap: 'wrap',
        fontSize: 13,
        lineHeight: 1.6,
        color: 'var(--on-dark-muted, #8fa3c4)',
        fontFamily: "'Montserrat', sans-serif",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/ucare-logo.png"
        alt="uCare"
        width={96}
        height={38}
        style={{ display: 'block', flexShrink: 0 }}
      />
      <span style={{ flex: '1 1 240px' }}>{UCARE_SENTENCE}</span>
    </div>
  )
}
