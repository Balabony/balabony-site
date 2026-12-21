// 21.12.2026: цифрові сертифікати конкурсу «Скоромовка Балабонів» 2026 — для перевірки номера на /sertyfikat.
// Лише ім'я (без прізвища) і клас / роль: так обіцяє сторінка конкурсу. Новий сертифікат = новий рядок.

export type Sertyfikat = { num: string; kind: 'uchasnyk' | 'vchytel'; name: string; info: string; date: string }

export const SERTYFIKATY: Sertyfikat[] = [
  { num: 'СБ26-0001', kind: 'uchasnyk', name: 'Данііл', info: '1 клас, Богуславка', date: '21.12.2026' },
  { num: 'СБ26-0002', kind: 'uchasnyk', name: 'Антон', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0003', kind: 'uchasnyk', name: 'Богдан', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0004', kind: 'uchasnyk', name: 'Гордій', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0005', kind: 'uchasnyk', name: 'Дар’я', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0006', kind: 'uchasnyk', name: 'Кароліна', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0007', kind: 'uchasnyk', name: 'Ксенія', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0008', kind: 'uchasnyk', name: 'Ніка', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0009', kind: 'uchasnyk', name: 'Вікторія', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0010', kind: 'uchasnyk', name: 'Денис', info: '3-А клас, Хащувате', date: '21.12.2026' },
  { num: 'СБ26-0011', kind: 'uchasnyk', name: 'Ілля', info: '6 клас, Дніпро', date: '21.12.2026' },
  { num: 'СБ26-0012', kind: 'uchasnyk', name: 'Аріна', info: '7-А клас, Дніпро', date: '21.12.2026' },
  { num: 'СБ26-0013', kind: 'uchasnyk', name: 'Глєб', info: '6 клас, Дніпро', date: '21.12.2026' },
  { num: 'СБ26-0014', kind: 'uchasnyk', name: 'Єгор', info: '8 клас, Дніпро', date: '21.12.2026' },
  { num: 'СБ26-0015', kind: 'uchasnyk', name: 'Маргарита', info: '9 клас, Дніпро', date: '21.12.2026' },
  { num: 'СБ26-0016', kind: 'uchasnyk', name: 'Петро', info: '9 клас, Дніпро', date: '21.12.2026' },
  { num: 'СБ26-0017', kind: 'uchasnyk', name: 'Микола', info: '9 клас, Дніпро', date: '21.12.2026' },
  { num: 'СБ26-0018', kind: 'uchasnyk', name: 'Євангеліна', info: '4 клас, Жовті Води', date: '21.12.2026' },
  { num: 'СБ26-В001', kind: 'vchytel', name: 'Наталія Леонідівна', info: 'Богуславка', date: '21.12.2026' },
  { num: 'СБ26-В002', kind: 'vchytel', name: 'Ксенія Олександрівна', info: 'Хащувате', date: '21.12.2026' },
  { num: 'СБ26-В003', kind: 'vchytel', name: 'Ольга Іванівна', info: 'Дніпро', date: '21.12.2026' },
  { num: 'СБ26-В004', kind: 'vchytel', name: 'Оксана Валеріївна', info: 'Жовті Води', date: '21.12.2026' },
]

// «sb26 0001», «№ СБ26-0001», «SB26-V001» → «СБ26-0001» / «СБ26-В001»
export function normNum(raw: string): string {
  let s = String(raw || '').toUpperCase().replace(/№/g, '').replace(/\s+/g, '')
  s = s.replace(/^SB/, 'СБ').replace(/^CБ/, 'СБ').replace(/-V/, '-В').replace(/-B/, '-В')
  const m = s.match(/^СБ(\d{2})-?(В?)(\d{1,4})$/)
  if (!m) return s
  return `СБ${m[1]}-${m[2]}${m[3].padStart(m[2] ? 3 : 4, '0')}`
}

export function findSertyfikat(raw: string): Sertyfikat | null {
  const n = normNum(raw)
  return SERTYFIKATY.find((x) => x.num === n) ?? null
}
