"use client"

import { useState } from "react"
import { classNames } from "@/lib/format"
import type { FaqItem } from "@/data/faq"

export interface FaqAccordionProps {
  items: FaqItem[]
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  function toggle(index: number) {
    setOpenIndex((current) => (current === index ? null : index))
  }

  return (
    <div className="space-y-4">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        return (
          <div
            key={item.question}
            className={classNames(
              "rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md",
              isOpen && "border-brand-purple/40"
            )}
          >
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-gray-900"
            >
              {item.question}
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className={classNames(
                  "shrink-0 text-brand-purple transition-transform",
                  isOpen && "rotate-180"
                )}
              >
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {isOpen && <p className="px-6 pb-4 text-gray-600">{item.answer}</p>}
          </div>
        )
      })}
    </div>
  )
}
