import { OMNIX360_HOME_URL, OMNIX360_HOST } from '@/lib/omnixProgressFaq'

interface FaqAnswerTextProps {
  text: string
}

/** Plain FAQ answer text; the Omnix360 address becomes a link (the JSON-LD keeps the same plain text). */
export function FaqAnswerText({ text }: FaqAnswerTextProps) {
  const parts = text.split(OMNIX360_HOST)
  if (parts.length === 1) return <>{text}</>
  return (
    <>
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index < parts.length - 1 ? (
            <a
              href={OMNIX360_HOME_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#1F396D] underline underline-offset-2 hover:text-[#F16112]"
            >
              {OMNIX360_HOST}
            </a>
          ) : null}
        </span>
      ))}
    </>
  )
}
