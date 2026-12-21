import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { ThemeProvider } from '../../context/ThemeContext'

// 21.12.2026: англійська версія посібника /holosy/posibnyk (обіцянка у звіті uCare).
// Точний переклад погодженого українського тексту; нічого не додавати без згоди Назара.

const NAVY_DEEP = '#0a1628'
const GOLD = '#ef9f27'
const TEXT = '#dbe4f0'
const HEAD = '#f5f0e8'
const MUTED = '#a9b8d0'
const FONT = "'Montserrat', Arial, sans-serif"

export const metadata: Metadata = {
  title: 'How to Create Accessible Ukrainian Audio — a Practical Guide | Balabony',
  description:
    'A practical guide for publishers, libraries and NGOs: how to voice Ukrainian prose for blind and visually impaired listeners. Choosing works, stress marks, voices, pace, loudness, checklist.',
  alternates: {
    canonical: '/holosy/guide',
    languages: { uk: '/holosy/posibnyk', en: '/holosy/guide' },
  },
  openGraph: {
    title: 'How to Create Accessible Ukrainian Audio',
    description: 'A practical guide based on the results of the project “Voices They Can Hear” (uCare grant No. 4809).',
    url: '/holosy/guide',
    type: 'article',
    locale: 'en_US',
  },
}

const linkStyle = { color: GOLD, fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: 3 } as const

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} style={{ ...linkStyle, overflowWrap: 'anywhere' }} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} style={{ fontSize: 23, fontWeight: 800, color: HEAD, lineHeight: 1.3, margin: '40px 0 14px', scrollMarginTop: 80 }}>
      {children}
    </h2>
  )
}

function H3({ children }: { children: ReactNode }) {
  return <h3 style={{ fontSize: 19, fontWeight: 700, color: HEAD, lineHeight: 1.35, margin: '24px 0 10px' }}>{children}</h3>
}

function P({ children }: { children: ReactNode }) {
  return <p style={{ fontSize: 17, lineHeight: 1.7, color: TEXT, margin: '0 0 14px' }}>{children}</p>
}

function UL({ items }: { items: ReactNode[] }) {
  return (
    <ul style={{ fontSize: 17, lineHeight: 1.7, color: TEXT, margin: '0 0 14px', paddingLeft: 24 }}>
      {items.map((it, i) => (
        <li key={i} style={{ marginBottom: 10 }}>
          {it}
        </li>
      ))}
    </ul>
  )
}

/** Українські слова всередині англійського тексту: правильна вимова для екранного читання. */
function Uk({ children }: { children: ReactNode }) {
  return <span lang="uk">{children}</span>
}

const CONTENTS: { id: string; title: string }[] = [
  { id: 'who-for', title: 'Who this guide is for' },
  { id: 'choosing', title: '1. Choosing the works' },
  { id: 'text', title: '2. Preparing the text' },
  { id: 'voices', title: '3. Voices' },
  { id: 'recording', title: '4. Voicing' },
  { id: 'mixing', title: '5. Mixing and quality check' },
  { id: 'publishing', title: '6. Publishing and accessibility' },
  { id: 'mistakes', title: '7. Common mistakes' },
  { id: 'checklist', title: '8. Checklist for one work' },
]

const RELATED: { href: string; title: string; note: string }[] = [
  { href: '/holosy', title: 'Ukrainian audio stories', note: 'The works voiced following this guide' },
  { href: '/holosy/posibnyk', title: 'Українська версія', note: 'This guide in Ukrainian' },
  { href: '/cherga', title: 'Voicing queue', note: 'Readers vote on what to voice next' },
  { href: '/accessibility', title: 'Balabony accessibility', note: 'How the site works with screen readers' },
  { href: '/inclusivevoice', title: 'Inclusive Voice', note: 'Publishing for authors with disabilities' },
  { href: '/pro-balabony', title: 'About Balabony', note: 'Who we are and what we do' },
]

export default function GuidePage() {
  return (
    <ThemeProvider>
      <Header />
      <main style={{ background: NAVY_DEEP, padding: '48px 20px 72px', fontFamily: FONT }}>
        <article lang="en" style={{ maxWidth: 760, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
            <nav aria-label="Breadcrumb" style={{ fontSize: 14, color: MUTED }}>
              <Link href="/holosy" style={{ color: MUTED, textDecoration: 'underline' }}>
                Audio stories
              </Link>{' '}
              <span aria-hidden="true">›</span> Guide
            </nav>
            <Link href="/holosy/posibnyk" hrefLang="uk" lang="uk" style={{ ...linkStyle, fontSize: 15 }}>
              Українська версія
            </Link>
          </div>

          <h1 style={{ fontSize: 32, fontWeight: 800, color: HEAD, lineHeight: 1.22, margin: '0 0 14px' }}>
            How to Create Accessible Ukrainian Audio
          </h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: TEXT, fontStyle: 'italic', margin: '0 0 14px' }}>
            A practical guide based on the results of the project “Voices They Can Hear” (uCare grant No. 4809)
          </p>
          <p style={{ fontSize: 15.5, lineHeight: 1.65, color: MUTED, margin: '0 0 24px' }}>
            Lviv Regional NGO “Institute of Civil Society” and the Balabony platform, December 2026. This material may be
            freely copied and used with a link to <Link href="/" style={linkStyle}>balabony.com</Link>.
          </p>

          <nav
            aria-label="Table of contents"
            style={{
              background: 'linear-gradient(180deg, #11234a 0%, #0f1e3a 100%)',
              border: '1px solid rgba(239,159,39,0.35)',
              borderRadius: 14,
              padding: '18px 20px',
              marginBottom: 8,
            }}
          >
            <h2 style={{ fontSize: 17, fontWeight: 700, color: HEAD, margin: '0 0 8px' }}>Contents</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: 16, lineHeight: 1.9 }}>
              {CONTENTS.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} style={{ color: TEXT, textDecoration: 'underline', textUnderlineOffset: 3 }}>
                    {c.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <H2 id="who-for">Who this guide is for</H2>
          <P>
            For publishers, libraries and NGOs who want to voice Ukrainian prose for people who cannot read from a
            screen: blind people, people with low vision, and veterans recovering from injuries.
          </P>
          <P>
            In October–December 2026 we voiced 65 works by contemporary Ukrainian authors, with a total length of 20
            hours 36 minutes. All of them are available free of charge at{' '}
            <Link href="/holosy" style={linkStyle}>
              https://balabony.com/holosy
            </Link>
            . Below we describe how we did it, what it cost and which mistakes we made, so that you don’t repeat them.
          </P>

          <H2 id="choosing">1. Choosing the works</H2>
          <UL
            items={[
              'One or two standalone works from each author. Don’t take serials or sequels: each work must make sense on its own, without knowing the earlier parts.',
              'Leave out texts that sound bad read aloud, for example ones that read like interviews.',
              'Mark the reader’s age (0+, 6+, 12+, 16+, 18+) on the page of each work: not all stories are for children.',
            ]}
          />

          <H2 id="text">2. Preparing the text</H2>
          <H3>2.1. Spelling and grammar</H3>
          <P>
            Proofread every text before voicing it. Fix typos, words run together, and stray hyphens left over from line
            breaks: the voice will read them exactly as written.
          </P>
          <H3>2.2. Difficult words and stress</H3>
          <UL
            items={[
              'List the words where the stress may be wrong: rare words, dialect words, names, place names.',
              <>
                First check the stress in online dictionaries (we used{' '}
                <Ext href="https://goroh.pp.ua">goroh.pp.ua</Ext>). Only the words that are still in doubt go to the
                editor.
              </>,
              <>
                Voice all the difficult words in one file and say a number before each word. The editor listens and
                replies by number: “3 ok, 5 no”.
              </>,
            ]}
          />
          <H3>2.3. Marking the roles</H3>
          <P>
            Mark in the text who is speaking: the narrator and each character. A character’s inner thoughts in quotation
            marks are voiced by that character’s voice. The text of letters and notes is voiced by the voice of their
            writer.
          </P>
          <H3>2.4. Lines in other languages</H3>
          <P>
            Write a line in another language in that language. A Russian phrase written in Ukrainian letters will be
            read with Ukrainian pronunciation, while a character who speaks Russian needs genuine Russian pronunciation.
          </P>
          <H3>2.5. Opening and ending</H3>
          <P>
            Start every recording with the title of the work and the author’s name. Say “The End” (<Uk>«Кінець.»</Uk>)
            only at the end of children’s works.
          </P>

          <H2 id="voices">3. Voices</H2>
          <UL
            items={[
              'Your own voices. We cloned the voices of six editors and writers with their written consent. Keep these consents. Set things up so that only you can use the voice.',
              'For roles not covered by our own voices (for example, some male roles), we added ready-made voices from the service’s library.',
              'The gender and age of the voice must match the character. Older women get voices that sound older (mothers, grandmothers). Don’t give a father’s role to a voice that sounds too young.',
              '3–4 voices per work is best: more confuses the listener.',
              'The editor chooses the narrator. Send the editor the cast list before recording, and start recording only after the editor’s “ok”.',
            ]}
          />

          <H2 id="recording">4. Voicing</H2>
          <UL
            items={[
              <>
                A stress mark over a vowel works, but not always. If the voice ignores it, prepare a second version with a
                capital letter on the stressed vowel (<Uk>мурлИкати</Uk>) and let the editor listen to both.
              </>,
              'Pace: about 118–120 words per minute. We checked it on every work: 105 words per minute sounded too slow, and our very first work was too fast.',
              'Corrections. Voice each corrected phrase separately in two versions, and the editor chooses. Insert the approved version into the recording and report the exact minutes of the changes, so that the editor listens only to those places.',
            ]}
          />

          <H2 id="mixing">5. Mixing and quality check</H2>
          <UL
            items={[
              'Bring each voice to a common loudness, then normalize the whole recording. Our overall level is about −17.7 LUFS, with peaks no higher than −1.5 dBFS. No character should be noticeably quieter or louder.',
              'Measure loudness and pace before sending.',
              'The editor listens to the whole work: automation doesn’t guarantee correct stress and intonation.',
            ]}
          />

          <H2 id="publishing">6. Publishing and accessibility</H2>
          <UL
            items={[
              'Put the mp3 on your website; on the work’s page: a “Listen” button with the duration, an age label, and the author’s name linked to their works.',
              'Make all audio free and available without registration: for people without sight this is the simplest path.',
              'Check that every file opens and that the duration on the button matches the real one.',
              <>
                Test with the people it is made for. We invited 6 people with disabilities. Findings (in Ukrainian):{' '}
                <Ext href="https://lvivdim.com/platforma-audioistorij-balabony-utos-protestuvav/">
                  https://lvivdim.com/platforma-audioistorij-balabony-utos-protestuvav/
                </Ext>
              </>,
            ]}
          />

          <H2 id="mistakes">7. Common mistakes</H2>
          <UL
            items={[
              'Recorded the whole work without waiting for the difficult words to be confirmed. Result: re-recording and wasted credits.',
              'Didn’t agree on the cast list before recording.',
              'Gave a father’s role to a young voice.',
              'Uneven loudness of characters: one voice is barely audible, another too loud.',
              'A Russian line written in Ukrainian letters.',
              'Relied only on the stress mark, and the voice ignored it.',
              'Forgot the opening with the title and the author.',
              <>
                Said “The End” (<Uk>«Кінець.»</Uk>) at the end of a story for adults.
              </>,
            ]}
          />

          <H2 id="checklist">8. Checklist for one work</H2>
          <ol style={{ fontSize: 17, lineHeight: 1.7, color: TEXT, margin: '0 0 14px', paddingLeft: 28 }}>
            {[
              'The text has been proofread.',
              'Difficult words have been checked in dictionaries; doubtful words have been agreed with the editor.',
              'Roles are marked, voices are cast and agreed.',
              'Difficult words are voiced in one file with numbers; the editor has replied.',
              'The whole work is voiced line by line; there is an opening with the title and the author.',
              'Pace is 118–120 words per minute; the voices’ loudness is evened out.',
              'The editor has listened and sent corrections; corrections are voiced separately and approved.',
              'Approved corrections are inserted, and the minutes of the changes are reported.',
              'The file is published and opens; the duration on the button is correct.',
              'The age label and the link to the author have been checked.',
            ].map((t, i) => (
              <li key={i} style={{ marginBottom: 8 }}>
                {t}
              </li>
            ))}
          </ol>

          <section
            aria-labelledby="see-also"
            style={{ marginTop: 48, paddingTop: 24, borderTop: '1px solid rgba(200,212,232,0.18)' }}
          >
            <h2 id="see-also" style={{ fontSize: 20, fontWeight: 700, color: HEAD, margin: '0 0 6px' }}>
              See also
            </h2>
            <p style={{ fontSize: 14.5, color: MUTED, margin: '0 0 14px' }}>These pages are in Ukrainian.</p>
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))',
                gap: 12,
              }}
            >
              {RELATED.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    hrefLang="uk"
                    style={{
                      display: 'block',
                      height: '100%',
                      background: 'linear-gradient(180deg, #11234a 0%, #0f1e3a 100%)',
                      border: '1px solid rgba(239,159,39,0.3)',
                      borderRadius: 12,
                      padding: '14px 16px',
                      textDecoration: 'none',
                    }}
                  >
                    <span lang={r.href === '/holosy/posibnyk' ? 'uk' : undefined} style={{ display: 'block', fontSize: 16, fontWeight: 700, color: GOLD }}>
                      {r.title}
                    </span>
                    <span style={{ display: 'block', fontSize: 14.5, color: MUTED, marginTop: 4, lineHeight: 1.5 }}>
                      {r.note}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div
            style={{
              marginTop: 40,
              paddingTop: 22,
              borderTop: '1px solid rgba(200,212,232,0.18)',
              fontSize: 14,
              lineHeight: 1.6,
              color: '#8fa3c4',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ucare-logo.png"
                alt="uCare"
                width={120}
                height={48}
                style={{ display: 'block', flexShrink: 0 }}
              />
              <span style={{ flex: '1 1 280px' }}>This project is implemented with the support of uCare under the uCare Empowerment and Victory Hubs 2026 Rise programmes.</span>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </ThemeProvider>
  )
}
