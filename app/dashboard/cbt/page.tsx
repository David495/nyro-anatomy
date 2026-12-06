import Link from "next/link";
import BoneQuiz from "./bone-quiz";

export default function CBTPage() {
  return (
    <section className="inner-page">
      <Link href="/dashboard" className="back-link">← Dashboard</Link>
      <span className="eyebrow">ASSESSMENT & ACTIVE RECALL</span>
      <h1>Know what you <em>know.</em></h1>
      <p className="inner-intro">Practise identifying anatomical structures, test your recall, and learn from clear explanations after every answer.</p>

      <div className="cbt-feature-grid">
        <article><span className="feature-symbol">◷</span><h2>Exam-style practice</h2><p>Build confidence with focused question sets and single-best-answer questions.</p></article>
        <article><span className="feature-symbol">◎</span><h2>Learn from answers</h2><p>Review concise explanations after each question, including the anatomical reason behind the answer.</p></article>
        <article><span className="feature-symbol">↗</span><h2>Build stronger recall</h2><p>Repeat a topic and use your score to decide what to revise next.</p></article>
      </div>

      <div className="mt-8">
        <div className="mb-4"><span className="eyebrow">STARTER QUESTION SET</span><h2 className="mt-2 text-2xl font-black text-[#101B2D]">Upper limb, lower limb and skull bones</h2><p className="mt-2 text-sm leading-6 text-slate-600">Eight foundational questions covering common bones and anatomical landmarks.</p></div>
        <BoneQuiz />
      </div>

      <div className="notice-panel mt-6"><strong>Practice mode preview.</strong><p>Your score is shown on this device during the session. Saving quiz history, adaptive question sets, timed CBT exams and institution rankings will be connected to student accounts in a later stage. Questions are learning prompts and should be checked against your course materials.</p></div>
    </section>
  );
}
