import { queryOptions, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { generateQuestions } from "@/api/generated/sdk.gen";
import type { Question } from "@/api/generated/types.gen";
import { unwrap } from "@/api/unwrap";

const questionsQuery = queryOptions({
  queryKey: ["questions"],
  queryFn: () => unwrap(generateQuestions({ throwOnError: true })),
});

export const QuestionCard = ({
  item,
  index,
}: {
  item: Question;
  index: number;
}) => {
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
          {index + 1}
        </span>
        <h2 className="text-lg font-semibold text-slate-900">{item.question}</h2>
      </div>
      <button
        type="button"
        className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
        aria-expanded={showAnswer}
        onClick={() => setShowAnswer((visible) => !visible)}
      >
        {showAnswer ? "Masquer la réponse" : "Voir la réponse"}
      </button>
      {showAnswer ? (
        <div className="mt-4 rounded-lg bg-slate-50 p-4" aria-live="polite">
          <p className="font-medium text-slate-900">{item.answer}</p>
          <p className="mt-2 text-slate-600">{item.explanation}</p>
        </div>
      ) : null}
    </article>
  );
};

export const QuestionsPage = () => {
  const { data, error, isError, isLoading, isFetching, refetch } =
    useQuery(questionsQuery);

  return (
    <main className="mx-auto flex min-h-full max-w-3xl flex-col gap-6 p-6 sm:p-10">
      <header className="flex flex-col gap-3">
        <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
          Sciences au quotidien
        </p>
        <h1 className="text-3xl font-bold text-slate-950">
          Questions quotidiennes
        </h1>
        <p className="max-w-2xl text-slate-600">
          Des questions scientifiques inspirées de la vie de tous les jours,
          du collège à l’ingénieur.
        </p>
      </header>
      <div>
        <button
          type="button"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          {isFetching ? "Génération en cours…" : "Nouvelles questions"}
        </button>
      </div>
      {isLoading ? <p role="status">Chargement des questions…</p> : null}
      {isError ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">
          {error instanceof Error
            ? error.message
            : "Impossible de charger les questions. Réessaie."}
        </p>
      ) : null}
      {data ? (
        <div className="grid gap-4">
          {data.questions.map((item, index) => (
            <QuestionCard
              key={`${index}-${item.question}`}
              item={item}
              index={index}
            />
          ))}
        </div>
      ) : null}
    </main>
  );
};
