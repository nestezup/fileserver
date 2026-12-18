import Link from "next/link";

// 시안 A: 사내보 1면처럼 — 큰 명조 제목, 가는 괘선, 번호 붙은 단(段)
const features = [
  {
    title: "찾기",
    description: "파일 이름과 폴더 경로로 필요한 파일을 빠르게 찾습니다.",
  },
  {
    title: "열기",
    description: "문서와 이미지를 내려받지 않고 브라우저에서 바로 엽니다.",
  },
  {
    title: "내려받기",
    description: "파일 하나든 폴더 전체든 클릭 한 번으로 내려받습니다.",
  },
  {
    title: "권한",
    description: "사람과 그룹별로 볼 수 있는 파일과 폴더를 정합니다.",
  },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-16 sm:py-24">
      <div className="flex items-center justify-between border-y-2 border-zinc-900 py-2 text-xs font-medium tracking-[0.2em] text-zinc-700 uppercase">
        <span>Hanbit Archive</span>
        <span>사내 자료실</span>
      </div>

      <section className="grid gap-10 border-b border-zinc-300 py-14 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] sm:items-end">
        <h1 className="text-5xl leading-[1.1] text-zinc-900 sm:text-7xl">
          한빛
          <br />
          파일 서버
        </h1>
        <div>
          <p className="text-lg leading-8 text-zinc-700">
            팀의 모든 파일을 한곳에서 찾고, 열고, 내려받고, 안전하게 나누세요.
          </p>
          <Link
            href="/files"
            className="mt-8 inline-flex h-12 items-center gap-3 border-b-2 border-blue-600 text-lg font-semibold text-blue-700 transition-colors hover:border-blue-800 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
          >
            자료실 들어가기 <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section
        id="features"
        aria-label="주요 기능"
        className="grid scroll-mt-12 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-zinc-300"
      >
        {features.map((feature, i) => (
          <article key={feature.title} className="border-b border-zinc-300 py-8 lg:border-b-0 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <p className="font-serif text-sm text-blue-600" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h2 className="mt-2 text-2xl text-zinc-900">{feature.title}</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-600">{feature.description}</p>
          </article>
        ))}
      </section>

      <p className="mt-12 border-t border-zinc-300 pt-4 text-xs text-zinc-500">GitHub 동기화 확인</p>
    </main>
  );
}
