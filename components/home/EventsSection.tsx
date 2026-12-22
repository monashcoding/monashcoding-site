'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { RibbonAwareSection } from '@/components/RibbonAwareSection'
import type { EventsSectionData, EventDocument, EventTag } from '@/lib/sanity/types'
import { EVENT_TAGS } from '@/lib/events/eventTags'
import { EventCard } from '@/components/events/EventCard'
import { FizzleEdge } from './FizzleEdge'

const FILTER_OPTIONS: { label: string; value: EventTag | 'all' }[] = [
  { label: 'All', value: 'all' },
  ...EVENT_TAGS.map((t) => ({ label: t.filterLabel, value: t.value })),
]

const containerVariants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      staggerChildren: 0.08,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
    },
  },
}

interface EventsSectionProps {
  data?: EventsSectionData
  events?: EventDocument[]
}

const INITIAL_GRID_COUNT = 3
const LOAD_MORE_COUNT = 6

export function EventsSection({ data, events = [] }: EventsSectionProps) {
  const heading = data?.heading ?? 'Events & Announcements'
  const [activeTag, setActiveTag] = useState<EventTag | 'all'>('all')
  const [visibleCount, setVisibleCount] = useState(INITIAL_GRID_COUNT)

  const now = useMemo(() => new Date(), [])

  const todayMelbourne = useMemo(
    () => now.toLocaleDateString('en-CA', { timeZone: 'Australia/Melbourne' }),
    [now],
  )

  const isPastEvent = useMemo(() => {
    return (e: EventDocument) => {
      if (e.endDate) return new Date(e.endDate) < now
      const eventDay = new Date(e.date).toLocaleDateString('en-CA', { timeZone: 'Australia/Melbourne' })

      return todayMelbourne > eventDay
    }
  }, [now, todayMelbourne])

  const sortByDateDesc = (a: EventDocument, b: EventDocument) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()

  const filteredEvents = useMemo(() => {
    if (activeTag === 'archives') return events.filter(isPastEvent).sort(sortByDateDesc)

    // "all" tab: upcoming (soonest first, pinned on top — server order), then past (most recent first)
    if (activeTag === 'all') {
      const upcoming = events.filter((e) => !isPastEvent(e))
      const past = events.filter(isPastEvent).sort(sortByDateDesc)

      return [...upcoming, ...past]
    }

    // Category tabs: upcoming first, then past (same as "all" but filtered by tag)
    const tagged = events.filter((e) => e.tag === activeTag)
    const upcoming = tagged.filter((e) => !isPastEvent(e))
    const past = tagged.filter(isPastEvent).sort(sortByDateDesc)

    return [...upcoming, ...past]
  }, [activeTag, events, isPastEvent])

  const isArchivesView = activeTag === 'archives'

  const featuredEvent = useMemo(() => {
    if (filteredEvents.length === 0 || isArchivesView) return null
    // Only upcoming events can be featured
    const upcomingEvents = filteredEvents.filter((e) => !isPastEvent(e))

    if (upcomingEvents.length === 0) return null

    return upcomingEvents.find((event) => event.isPinned) ?? upcomingEvents[0]
  }, [filteredEvents, isArchivesView, isPastEvent])

  const remainingEvents = useMemo(() => {
    if (isArchivesView) return filteredEvents

    if (!featuredEvent) return filteredEvents

    return filteredEvents.filter((event) => event._id !== featuredEvent._id)
  }, [filteredEvents, featuredEvent, isArchivesView])

  const visibleRemaining = remainingEvents.slice(0, visibleCount)
  const hasMore = visibleCount < remainingEvents.length

  // Reset visible count when switching tabs
  const handleTagChange = (tag: EventTag | 'all') => {
    setActiveTag(tag)
    setVisibleCount(INITIAL_GRID_COUNT)
  }

  return (
    <RibbonAwareSection
      backgroundClassName="bg-background"
      className="overflow-hidden"
      contentClassName="relative py-[clamp(5.5rem,10vw,8rem)] px-6 md:px-8"
    >
      <FizzleEdge side="left" />
      <FizzleEdge side="right" />
      <motion.div
        className="relative mx-auto max-w-[1240px]"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.16 }}
        variants={containerVariants}
      >
        <motion.div variants={itemVariants} className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-[clamp(2.2rem,4.9vw,4rem)] font-semibold leading-[0.98] text-foreground">
              {heading}
            </h2>
          </div>
          <p className="max-w-[28rem] text-sm leading-relaxed text-white/55 md:text-base">
            Discover workshops, socials, and flagship projects. Filter by category and jump straight into what matters most this semester.
          </p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="mb-10 inline-flex flex-wrap items-center gap-2 rounded-lg bg-[#1e1e1e] p-2"
        >
          {FILTER_OPTIONS.map((filter) => {
            const active = activeTag === filter.value

            return (
              <motion.button
                key={filter.value}
                onClick={() => handleTagChange(filter.value)}
                className={`relative overflow-hidden rounded-lg px-4 py-2.5 text-xs font-semibold tracking-[0.11em] uppercase transition-colors duration-300 md:text-[0.78rem] ${
                  active ? 'text-[#252525]' : 'text-white/65 hover:text-white'
                }`}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
              >
                {active && (
                  <motion.span
                    layoutId="events-active-filter"
                    className="absolute inset-0 rounded-lg border border-accent/60 bg-accent"
                    transition={{ type: 'spring', stiffness: 340, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{filter.label}</span>
              </motion.button>
            )
          })}
        </motion.div>

        {filteredEvents.length > 0 ? (
          <div key={activeTag}>
            {/* Featured hero (non-archive views only) */}
            {featuredEvent && (
              <motion.div
                variants={itemVariants}
                className="mb-7"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <div className="mb-3 flex items-center justify-between gap-4">
                  <p className="text-[0.72rem] font-semibold tracking-[0.16em] uppercase text-accent/90">
                    Featured event
                  </p>
                  <span className="text-xs text-white/45">
                    {filteredEvents.length} {filteredEvents.length === 1 ? 'result' : 'results'}
                  </span>
                </div>
                <EventCard event={featuredEvent} index={0} />
              </motion.div>
            )}

            {/* Grid of remaining events */}
            {visibleRemaining.length > 0 && (
              <motion.div
                variants={itemVariants}
                className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: featuredEvent ? 0.08 : 0 }}
              >
                {visibleRemaining.map((event, index) => (
                  <EventCard key={event._id} event={event} index={index + 1} disableGreyOut={isArchivesView} />
                ))}
              </motion.div>
            )}

            {/* Load more button */}
            {hasMore && (
              <button
                onClick={() => setVisibleCount((prev) => prev + LOAD_MORE_COUNT)}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-white/3 py-3 text-xs font-semibold tracking-[0.12em] uppercase text-white/60 transition-colors hover:text-accent"
              >
                Load more events
              </button>
            )}
          </div>
        ) : (
          <motion.p
            key={`empty-${activeTag}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-lg border border-dashed border-white/20 bg-white/[0.02] py-14 text-center text-white/45"
          >
            No upcoming events in this category.
          </motion.p>
        )}
      </motion.div>
    </RibbonAwareSection>
  )
}
