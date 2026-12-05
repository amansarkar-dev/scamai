export function About() {
  return (
    <section className="mx-auto max-w-[760px] px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">About</p>
      <h1 className="mt-2 font-display text-4xl text-cream">A check for ordinary messages.</h1>
      <div className="mt-6 space-y-4 text-sm leading-7 text-slate">
        <p>
          ScamShield is for students, older adults, first-time smartphone users, job seekers, and
          anyone who gets a message that asks them to click, pay, or share a code.
        </p>
        <p>
          When a Gemini API key is configured on the server, a check sends the pasted message or
          screenshot to Gemini and shows that judgment. The example on the landing page is still a
          local rule preview and is labeled as one.
        </p>
        <p>
          A result is a reason to pause. It is not proof that a message is fraudulent, and a quiet
          result is not proof that a message is safe. Confirm anything important in an official app
          or with a number you already trust.
        </p>
      </div>
    </section>
  )
}
