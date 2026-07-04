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
    <div className="divide-y divide-gray-200 border-y border-gray-200">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        return (
          <div key={item.question}>
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-4 text-left font-semibold text-gray-900"
            >
              {item.question}
              <span className={classNames("transition-transform", isOpen && "rotate-45")}>+</span>
            </button>
            {isOpen && <p className="pb-4 text-gray-600">{item.answer}</p>}
          </div>
        )
      })}
    </div>
  )
}
