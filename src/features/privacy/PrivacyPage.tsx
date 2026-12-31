import { PageHeader } from '@/components/common/PageHeader'

const SECTIONS = [
  {
    title: 'HymnLink가 저장하는 정보',
    body: 'HymnLink는 회원 가입이 없고 이름이나 연락처를 받지 않습니다. 즐겨찾기, 예배 준비 기록(묵상과 콘티, 담은 YouTube 영상의 제목과 링크 포함)은 이용 중인 브라우저에만 저장되며 HymnLink 서버로 보내지 않습니다. 같은 브라우저를 함께 쓰는 사람은 볼 수 있고, 브라우저의 사이트 데이터를 지우면 함께 삭제됩니다.',
  },
  {
    title: 'YouTube 이용',
    body: 'HymnLink는 찬양 영상을 찾아 보여 주기 위해 YouTube API 서비스를 사용합니다. 워십팀 최신 영상, 찬양 상세, 아티스트 화면을 열거나, 담은 지 오래된 영상이 있는 콘티를 열거나, YouTube에서 찾기를 누르거나, 영상을 재생하면 브라우저가 YouTube에 직접 연결하므로 IP 주소, 브라우저 정보, 입력한 YouTube 검색어가 Google에 전달되고 Google이 쿠키나 비슷한 기술을 사용할 수 있습니다. YouTube 검색 결과는 같은 검색을 되풀이하지 않도록 탭을 닫을 때까지만 브라우저에 보관합니다.',
  },
]

const LINKS = [
  { label: 'YouTube 서비스 약관', url: 'https://www.youtube.com/t/terms' },
  { label: 'Google 개인정보처리방침', url: 'https://policies.google.com/privacy' },
]

export function PrivacyPage() {
  return (
    <>
      <PageHeader title="개인정보 안내" />
      <div className="page-container pb-20">
        <div className="max-w-2xl space-y-10">
          {SECTIONS.map(({ title, body }) => (
            <section key={title}>
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="mt-3 leading-relaxed">{body}</p>
            </section>
          ))}
          <section>
            <h2 className="text-xl font-semibold">함께 적용되는 약관</h2>
            <p className="mt-3 leading-relaxed">
              HymnLink에서 YouTube 영상을 이용하면 YouTube 서비스 약관에도 동의하는 것으로 봅니다.
            </p>
            <ul className="mt-3 space-y-1">
              {LINKS.map(({ label, url }) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-9 items-center rounded-sm text-primary underline underline-offset-4"
                  >
                    {label}
                    <span className="sr-only">(새 창)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
