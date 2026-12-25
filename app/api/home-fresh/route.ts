import { NextResponse } from 'next/server'
import { getFreshStories, getFairytales } from '@/lib/home-data'

/**
 * Поточний набір вітрини головної.
 *
 * Сторінка головної лежить у кеші, і після простою читач отримував стару копію
 * з попередніми історіями. Клієнт питає цей маршрут з номером години в адресі,
 * тому кожної нової години набір рахується наново.
 */
export const dynamic = 'force-dynamic'

export async function GET() {
  const [stories, tales] = await Promise.all([getFreshStories(9), getFairytales(3)])
  return NextResponse.json(
    { stories, tales },
    { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } },
  )
}
