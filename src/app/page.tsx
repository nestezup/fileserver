import Link from "next/link";

const features = [
  {
    icon: "🔍",
    title: "찾기",
    description: "파일 이름과 폴더 경로로 필요한 파일을 빠르게 찾습니다.",
  },
  {
    icon: "📂",
    title: "열기",
    description: "문서와 이미지를 내려받지 않고 브라우저에서 바로 엽니다.",
  },
  {
    icon: "⬇️",
    title: "내려받기",
    description: "파일 하나든 폴더 전체든 클릭 한 번으로 내려받습니다.",
  },
  {
    icon: "🔒",
    title: "권한",
    description: "사람과 그룹별로 볼 수 있는 파일과 폴더를 정합니다.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center bg-zinc-50 px-6 py-24 dark:bg-zinc-950">
      <section className="flex max-w-3xl flex-col items-center text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-6xl dark:text-zinc-50">
          한빛 파일 서버
        </h1>
        <p className="mt-6 text-lg text-zinc-600 sm:text-xl dark:text-zinc-400">
          팀의 모든 파일을 한곳에서 찾고, 열고, 내려받고, 안전하게 나누세요.
        </p>
        <Link
          href="/files"
          className="mt-10 inline-flex h-12 items-center justify-center rounded-full bg-blue-600 px-8 text-base font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          시작하기
        </Link>
      </section>

      <section
        id="features"
        className="mt-24 grid w-full max-w-5xl scroll-mt-12 gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        {features.map((feature) => (
          <article
            key={feature.title}
            className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="text-3xl" aria-hidden="true">
              {feature.icon}
            </div>
            <h2 className="mt-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              {feature.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {feature.description}
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
