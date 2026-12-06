"use client";

import { useState } from "react";

const questions = [
  {
    prompt: "The olecranon process is a prominent feature of which bone?",
    options: ["Radius", "Ulna", "Humerus", "Scapula"],
    answer: 1,
    explanation: "The olecranon is the large proximal projection of the ulna. It forms the point of the elbow and fits into the olecranon fossa of the humerus during extension.",
    region: "Upper limb",
  },
  {
    prompt: "The sella turcica is found on which bone?",
    options: ["Ethmoid", "Temporal", "Sphenoid", "Occipital"],
    answer: 2,
    explanation: "The sella turcica is a saddle-shaped depression on the body of the sphenoid bone. Its hypophyseal fossa houses the pituitary gland.",
    region: "Skull",
  },
  {
    prompt: "The medial malleolus is part of the distal end of which bone?",
    options: ["Fibula", "Tibia", "Talus", "Calcaneus"],
    answer: 1,
    explanation: "The medial malleolus is the medial projection of the distal tibia. The lateral malleolus is formed by the distal fibula.",
    region: "Lower limb",
  },
  {
    prompt: "Which carpal bone lies on the thumb side of the proximal carpal row?",
    options: ["Lunate", "Triquetrum", "Pisiform", "Scaphoid"],
    answer: 3,
    explanation: "The scaphoid is the lateral-most bone in the proximal carpal row in anatomical position. It is a common site of injury after a fall on an outstretched hand.",
    region: "Hand",
  },
  {
    prompt: "The greater trochanter is a landmark on which bone?",
    options: ["Femur", "Tibia", "Ilium", "Fibula"],
    answer: 0,
    explanation: "The greater trochanter is a large lateral projection on the proximal femur. Several muscles of the gluteal region attach to it.",
    region: "Lower limb",
  },
  {
    prompt: "The foramen magnum is located in the:",
    options: ["Parietal bone", "Sphenoid bone", "Occipital bone", "Temporal bone"],
    answer: 2,
    explanation: "The foramen magnum is the large opening in the occipital bone through which the medulla continues as the spinal cord.",
    region: "Skull",
  },
  {
    prompt: "The glenoid cavity, which articulates with the head of the humerus, belongs to the:",
    options: ["Clavicle", "Scapula", "Sternum", "Humerus"],
    answer: 1,
    explanation: "The glenoid cavity is a shallow articular surface on the lateral angle of the scapula. Together with the head of the humerus, it forms the shoulder joint.",
    region: "Pectoral girdle",
  },
  {
    prompt: "The radial tuberosity is an attachment site on the:",
    options: ["Ulna", "Humerus", "Radius", "Scaphoid"],
    answer: 2,
    explanation: "The radial tuberosity is a roughened area on the proximal radius and is the insertion site of the biceps brachii tendon.",
    region: "Forearm",
  },
];

export default function BoneQuiz() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const progress = finished ? 100 : ((index + 1) / questions.length) * 100;

  function chooseOption(optionIndex: number) {
    if (selected !== null) return;
    setSelected(optionIndex);
    if (optionIndex === question.answer) setScore((current) => current + 1);
  }

  function nextQuestion() {
    if (selected === null) return;
    if (index === questions.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((current) => current + 1);
    setSelected(null);
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6 text-[#101B2D] shadow-sm sm:p-8">
        <span className="text-xs font-extrabold tracking-[0.18em] text-[#0B9D90]">BONE IDENTIFICATION / RESULTS</span>
        <div className="mt-6 flex flex-col items-center text-center">
          <div className="grid h-28 w-28 place-items-center rounded-full border-8 border-[#16B8A6]/20 bg-[#16B8A6]/10">
            <span className="text-3xl font-black">{percentage}%</span>
          </div>
          <h3 className="mt-5 text-2xl font-black">You scored {score} out of {questions.length}</h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{percentage >= 80 ? "Strong work. Keep connecting each landmark to its bone and anatomical region." : percentage >= 50 ? "Good start. Review the explanations and try again to strengthen recall." : "Use the explanations to revise the landmarks, then repeat the quiz. Repetition builds anatomical recall."}</p>
          <button type="button" onClick={restart} className="button-primary mt-6">Try again ↻</button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 text-[#101B2D] shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><span className="text-xs font-extrabold tracking-[0.18em] text-[#0B9D90]">BONE IDENTIFICATION</span><h2 className="mt-2 text-xl font-black">Know your landmarks</h2></div>
        <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">Question {index + 1} of {questions.length}</span>
      </div>
      <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#16B8A6] transition-all" style={{ width: `${progress}%` }} /></div>
      <div className="mt-7 flex items-center gap-2 text-xs font-bold text-slate-500"><span className="rounded-md bg-[#16B8A6]/10 px-2 py-1 text-[#087F76]">{question.region}</span><span>·</span><span>Single best answer</span></div>
      <h3 className="mt-4 text-lg font-extrabold leading-7 sm:text-xl">{question.prompt}</h3>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const isCorrect = optionIndex === question.answer;
          const isSelected = optionIndex === selected;
          const style = selected === null
            ? "border-slate-200 bg-white hover:border-[#16B8A6] hover:bg-[#16B8A6]/5"
            : isCorrect
              ? "border-emerald-400 bg-emerald-50 text-emerald-900"
              : isSelected
                ? "border-red-300 bg-red-50 text-red-900"
                : "border-slate-200 bg-slate-50 text-slate-500";
          return <button key={option} type="button" onClick={() => chooseOption(optionIndex)} disabled={selected !== null} className={`flex min-h-14 items-center gap-3 rounded-xl border p-4 text-left text-sm font-bold transition ${style}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-black">{String.fromCharCode(65 + optionIndex)}</span>{option}{selected !== null && isCorrect && <span className="ml-auto text-emerald-700">✓</span>}</button>;
        })}
      </div>
      {selected !== null && <div className={`mt-5 rounded-xl border p-4 ${selected === question.answer ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}><strong className="text-sm">{selected === question.answer ? "Correct answer" : `Not quite. Correct answer: ${question.options[question.answer]}`}</strong><p className="mt-2 text-sm leading-6 text-slate-700">{question.explanation}</p></div>}
      <div className="mt-6 flex items-center justify-between gap-3"><span className="text-xs font-semibold text-slate-500">Score: {score} / {questions.length}</span><button type="button" onClick={nextQuestion} disabled={selected === null} className="button-primary disabled:cursor-not-allowed disabled:opacity-40">{index === questions.length - 1 ? "See results" : "Next question"} →</button></div>
    </section>
  );
}
