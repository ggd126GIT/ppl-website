import Link from "next/link"

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-6xl px-6 py-10 text-sm text-gray-600">
        <p className="font-semibold text-gray-900">.ppl Solutions, Inc.</p>
        <p className="mt-2">Power your business with .ppl</p>
        <div className="mt-4 flex gap-6">
          <Link href="/resources/faq" className="hover:text-gray-900">
            FAQ
          </Link>
          <Link href="/resources/referral" className="hover:text-gray-900">
            Referral Program
          </Link>
          <Link href="/contact" className="hover:text-gray-900">
            Contact
          </Link>
        </div>
        <p className="mt-6">&copy; {year} .ppl Solutions, Inc. All rights reserved.</p>
      </div>
    </footer>
  )
}
